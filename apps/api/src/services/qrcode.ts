import type { AppEnv, QRCodeDoc, TypeContenuQR } from "../types/index.js";
import {
  d1First,
  d1All,
  d1Run,
  d1Insert,
  type D1BindValue,
} from "../lib/db.js";
import {
  generateQRCodeImage,
  detectTypeContenu,
  encodeQRContent,
} from "../lib/qr-generator.js";
import {
  uploadQRImage,
  buildQRImageKey,
  getPublicR2Url,
  deleteQRImage,
} from "../lib/r2.js";
import { signR2Url } from "../lib/r2-signed-url.js";
import { preparerContenuDynamique } from "./contenu-dynamique.js";
import {
  chargerFichePourQr,
  construireUrlPublique,
} from "./fiche.js";
import type {
  CreateLotInput,
  CreateQRCodeInput,
  UpdateQRCodeInput,
  ListQRCodeInput,
} from "../validators/qrcode.js";
import type { QRCode as QRCodeType } from "@free-qr/shared-types";
import { HTTPException } from "hono/http-exception";

export interface QRCodeRow {
  id: number;
  public_id: string;
  id_utilisateur: number;
  id_modele: number | null;
  id_fiche: number | null;
  nom: string | null;
  contenu: string;
  type_contenu: TypeContenuQR;
  est_dynamique: number;
  alias_court: string | null;
  parametres: string;
  est_actif: number;
  date_creation: string;
  date_expiration: string | null;
  nombre_scans_total: number;
  url_image: string | null;
}

const ALPHANUM = "abcdefghijklmnopqrstuvwxyz0123456789";

function generateShortAlias(length = 7): string {
  let alias = "";
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  for (let i = 0; i < length; i++) {
    alias += ALPHANUM[bytes[i] % ALPHANUM.length];
  }
  return alias;
}

function parseParameters(parametres: string | null): QRCodeType["parametres"] {
  try {
    return parametres
      ? (JSON.parse(parametres) as QRCodeType["parametres"])
      : {};
  } catch {
    return {};
  }
}

async function toPublicQR(
  env: AppEnv["Bindings"],
  row: QRCodeRow,
): Promise<QRCodeType> {
  // `qrcodes.id_fiche` est la clé interne ; l'API expose le `public_id`
  // (UUID) utilisé par le frontend.
  let idFiche: string | undefined;
  if (row.id_fiche) {
    const ficheRow = await d1First<{ public_id: string }>(
      env,
      "SELECT public_id FROM fiches WHERE id = ?",
      row.id_fiche,
    );
    idFiche = ficheRow?.public_id;
  }

  return {
    id: String(row.id),
    idUtilisateur: String(row.id_utilisateur),
    nom: row.nom ?? undefined,
    contenu: row.contenu,
    typeContenu: row.type_contenu,
    estDynamique: row.est_dynamique === 1,
    aliasCourt: row.alias_court ?? undefined,
    parametres: parseParameters(row.parametres),
    estActif: row.est_actif === 1,
    dateCreation: row.date_creation,
    dateExpiration: row.date_expiration ?? undefined,
    nombreScansTotal: row.nombre_scans_total,
    urlImage: row.url_image
      ? await signR2Url(env, row.url_image)
      : undefined,
    idModele: row.id_modele ? String(row.id_modele) : undefined,
    idFiche,
  };
}

async function ensureUniqueAlias(
  env: AppEnv["Bindings"],
  length = 7,
  maxAttempts = 10,
): Promise<string> {
  for (let i = 0; i < maxAttempts; i++) {
    const alias = generateShortAlias(length);
    const existing = await d1First<{ id: number }>(
      env,
      "SELECT id FROM qrcodes WHERE alias_court = ?",
      alias,
    );
    if (!existing) return alias;
  }
  throw new HTTPException(500, {
    message: "Unable to generate unique short alias",
  });
}

const ALIAS_PRIS = "Cet alias est déjà utilisé, choisissez-en un autre";

async function verifierAliasLibre(
  env: AppEnv["Bindings"],
  alias: string,
): Promise<string> {
  const pris = await d1First<{ id: number }>(
    env,
    "SELECT id FROM qrcodes WHERE alias_court = ?",
    alias,
  );
  if (pris) throw new HTTPException(409, { message: ALIAS_PRIS });
  return alias;
}

const DESIGN_DEFAUT = { taille: 512, correction: "M", cadre: true } as const;

/** Type et contenu à enregistrer, validés pour un QR dynamique. */
function preparerContenu(input: {
  type?: string;
  contenu: string;
  typeContenu?: TypeContenuQR;
}): { typeContenu: TypeContenuQR; contenu: string; isDynamic: boolean } {
  const typeContenu =
    input.typeContenu || (detectTypeContenu(input.contenu) as TypeContenuQR);
  // Un QR dynamique peut contenir une URL, une vCard, du texte, un WiFi, etc.
  // On valide seulement que le contenu est exploitable pour son type : on ne
  // le force surtout pas en URL.
  if (input.type === "dynamique") {
    return {
      typeContenu,
      contenu: preparerContenuDynamique(typeContenu, input.contenu),
      isDynamic: true,
    };
  }
  return {
    typeContenu,
    contenu: input.typeContenu
      ? encodeQRContent(input.typeContenu, input.contenu)
      : input.contenu,
    isDynamic: false,
  };
}

/** Réserve `nombre` alias inédits en une requête par tentative. */
async function reserverAlias(
  env: AppEnv["Bindings"],
  nombre: number,
): Promise<string[]> {
  const alias = new Set<string>();
  for (let essai = 0; essai < 5 && alias.size < nombre; essai++) {
    const candidats = new Set<string>();
    while (alias.size + candidats.size < nombre) {
      const candidat = generateShortAlias();
      if (!alias.has(candidat)) candidats.add(candidat);
    }
    const pris = await d1All<{ alias_court: string }>(
      env,
      "SELECT alias_court FROM qrcodes WHERE alias_court IN (SELECT value FROM json_each(?))",
      JSON.stringify([...candidats]),
    );
    for (const { alias_court } of pris) candidats.delete(alias_court);
    for (const candidat of candidats) alias.add(candidat);
  }
  if (alias.size < nombre) {
    throw new HTTPException(500, { message: "Unable to generate unique aliases" });
  }
  return [...alias];
}

/**
 * Crée jusqu'à 100 QR codes en une seule insertion : tout ou rien.
 * Les images ne sont pas fabriquées ici (100 rendus PNG dépasseraient les
 * limites d'un Worker) : `/download` les génère à la demande.
 */
export async function createLot(
  env: AppEnv["Bindings"],
  userId: string,
  input: CreateLotInput,
): Promise<{ data: QRCodeType[]; total: number }> {
  const idUtilisateur = Number(userId);
  if (!Number.isFinite(idUtilisateur)) {
    throw new HTTPException(400, { message: "Invalid user id" });
  }

  const prets = input.qrcodes.map((qr, index) => {
    try {
      return { qr, ...preparerContenu(qr) };
    } catch (err) {
      if (err instanceof HTTPException) {
        throw new HTTPException(err.status, {
          message: `qrcodes[${index}] : ${err.message}`,
        });
      }
      throw err;
    }
  });
  const alias = await reserverAlias(env, prets.filter((p) => p.isDynamic).length);
  const now = new Date().toISOString();

  const lignes = prets.map(({ qr, typeContenu, contenu, isDynamic }) => ({
    public_id: crypto.randomUUID(),
    nom: qr.nom ?? null,
    contenu,
    type_contenu: typeContenu,
    est_dynamique: isDynamic ? 1 : 0,
    alias_court: isDynamic ? alias.pop()! : null,
    parametres: JSON.stringify({ ...DESIGN_DEFAUT, ...qr.design }),
    date_expiration: qr.dateExpiration
      ? new Date(qr.dateExpiration).toISOString()
      : null,
  }));

  const inserees = await d1All<{ id: number; public_id: string }>(
    env,
    `INSERT INTO qrcodes (
      public_id, id_utilisateur, nom, contenu, type_contenu, est_dynamique,
      alias_court, parametres, est_actif, date_creation, date_expiration
    )
    SELECT value ->> 'public_id', ?, value ->> 'nom', value ->> 'contenu',
           value ->> 'type_contenu', value ->> 'est_dynamique',
           value ->> 'alias_court', value ->> 'parametres', 1, ?,
           value ->> 'date_expiration'
    FROM json_each(?)
    RETURNING id, public_id`,
    idUtilisateur,
    now,
    JSON.stringify(lignes),
  );
  const ids = new Map(inserees.map((l) => [l.public_id, l.id]));

  const data = await Promise.all(
    lignes.map((ligne) =>
      toPublicQR(env, {
        ...ligne,
        id: ids.get(ligne.public_id)!,
        id_utilisateur: idUtilisateur,
        id_modele: null,
        id_fiche: null,
        est_actif: 1,
        date_creation: now,
        nombre_scans_total: 0,
        url_image: null,
      }),
    ),
  );
  return { data, total: data.length };
}

export async function createQRCode(
  env: AppEnv["Bindings"],
  userId: string,
  input: CreateQRCodeInput,
): Promise<QRCodeType> {
  const idUtilisateur = Number(userId);
  if (!Number.isFinite(idUtilisateur)) {
    throw new HTTPException(400, { message: "Invalid user id" });
  }

  const now = new Date().toISOString();
  let typeContenu: TypeContenuQR;
  let encodedContent: string;
  let isDynamic: boolean;
  let idFiche: number | null = null;

  if (input.idFiche) {
    // Le serveur construit lui-même l'URL : on ne fait jamais confiance à une
    // URL de fiche fournie par le client.
    const fiche = await chargerFichePourQr(env, userId, input.idFiche);
    typeContenu = "url";
    encodedContent = construireUrlPublique(env, fiche.publicId);
    isDynamic = true;
    idFiche = fiche.idInterne;
  } else {
    const contenu = input.contenu;
    if (!contenu) {
      throw new HTTPException(400, { message: "Le contenu est requis" });
    }

    ({
      typeContenu,
      contenu: encodedContent,
      isDynamic,
    } = preparerContenu({ ...input, contenu }));
  }

  const parametres: QRCodeType["parametres"] = {
    ...DESIGN_DEFAUT,
    ...input.design,
  };

  const nom = input.nom ?? null;
  const dateExpiration = input.dateExpiration
    ? new Date(input.dateExpiration).toISOString()
    : null;

  let aliasCourt: string | null = null;
  if (isDynamic) {
    aliasCourt = input.aliasCourt
      ? await verifierAliasLibre(env, input.aliasCourt)
      : await ensureUniqueAlias(env);
  }
  const baseUrl =
    env.API_BASE_URL?.replace(/\/$/, "") ?? "https://api.free-qrcode.app";
  const qrContent =
    isDynamic && aliasCourt ? `${baseUrl}/q/${aliasCourt}` : encodedContent;

  const publicId = crypto.randomUUID();
  const idModele = input.design?.idModele
    ? Number(input.design.idModele)
    : null;

  const qrId = await d1Insert(
    env,
    `INSERT INTO qrcodes (
      public_id, id_utilisateur, id_modele, id_fiche, contenu, type_contenu,
      est_dynamique, alias_court, parametres, est_actif, date_creation,
      nombre_scans_total, url_image, nom, date_expiration
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    publicId,
    idUtilisateur,
    idModele,
    idFiche,
    encodedContent,
    typeContenu,
    isDynamic ? 1 : 0,
    aliasCourt,
    JSON.stringify(parametres),
    1,
    now,
    0,
    null,
    nom,
    dateExpiration,
  ).catch((err: unknown) => {
    // Deux créations simultanées avec le même alias : la contrainte tranche.
    if (/UNIQUE.*alias_court/i.test(String(err))) {
      throw new HTTPException(409, { message: ALIAS_PRIS });
    }
    throw err;
  });

  if (!qrId) {
    throw new HTTPException(500, { message: "Failed to create QR code" });
  }

  const { buffer, mimeType, extension } = await generateQRCodeImage(
    qrContent,
    parametres,
  );
  const key = buildQRImageKey(userId, String(qrId), extension);
  let urlImage: string | undefined;

  if (env.QR_IMAGES) {
    await uploadQRImage(env.QR_IMAGES, key, buffer, mimeType);
    urlImage = getPublicR2Url(env, key);
    await d1Run(
      env,
      "UPDATE qrcodes SET url_image = ? WHERE id = ?",
      urlImage,
      qrId,
    );
  }

  return toPublicQR(env, {
    id: qrId,
    public_id: publicId,
    id_utilisateur: idUtilisateur,
    id_modele: idModele,
    id_fiche: idFiche,
    contenu: encodedContent,
    type_contenu: typeContenu,
    est_dynamique: isDynamic ? 1 : 0,
    alias_court: aliasCourt,
    parametres: JSON.stringify(parametres),
    est_actif: 1,
    date_creation: now,
    date_expiration: dateExpiration,
    nom,
    nombre_scans_total: 0,
    url_image: urlImage ?? null,
  });
}

export async function listQRCodes(
  env: AppEnv["Bindings"],
  userId: string,
  query: ListQRCodeInput,
): Promise<{
  data: QRCodeType[];
  total: number;
  page: number;
  limit: number;
  hasNext: boolean;
}> {
  const idUtilisateur = Number(userId);
  if (!Number.isFinite(idUtilisateur)) {
    throw new HTTPException(400, { message: "Invalid user id" });
  }

  const page = query.page || 1;
  const limit = query.limit || 20;
  const offset = (page - 1) * limit;

  const conditions: string[] = ["id_utilisateur = ?"];
  const params: D1BindValue[] = [idUtilisateur];

  if (query.type) {
    conditions.push("est_dynamique = ?");
    params.push(query.type === "dynamique" ? 1 : 0);
  }

  if (query.search) {
    const search = `%${query.search.trim()}%`;
    conditions.push("(nom LIKE ? OR contenu LIKE ? OR alias_court LIKE ?)");
    params.push(search, search, search);
  }

  const whereClause = conditions.join(" AND ");
  const countParams = [...params];

  const totalRow = await d1First<{ total: number }>(
    env,
    `SELECT COUNT(*) as total FROM qrcodes WHERE ${whereClause}`,
    ...countParams,
  );
  const total = totalRow?.total ?? 0;

  const rows = await d1All<QRCodeRow>(
    env,
    `SELECT * FROM qrcodes WHERE ${whereClause} ORDER BY date_creation DESC LIMIT ? OFFSET ?`,
    ...params,
    limit,
    offset,
  );

  return {
    data: await Promise.all(rows.map((row) => toPublicQR(env, row))),
    total,
    page,
    limit,
    hasNext: offset + rows.length < total,
  };
}

export async function getQRCodeById(
  env: AppEnv["Bindings"],
  userId: string,
  qrId: string,
): Promise<QRCodeType> {
  const id = Number(qrId);
  const idUtilisateur = Number(userId);
  if (!Number.isFinite(id) || !Number.isFinite(idUtilisateur)) {
    throw new HTTPException(400, { message: "Invalid QR code id" });
  }

  const row = await d1First<QRCodeRow>(
    env,
    "SELECT * FROM qrcodes WHERE id = ? AND id_utilisateur = ?",
    id,
    idUtilisateur,
  );
  if (!row) {
    throw new HTTPException(404, { message: "QR code not found" });
  }
  return toPublicQR(env, row);
}

export async function getQRCodeByPublicId(
  env: AppEnv["Bindings"],
  userId: string,
  publicId: string,
): Promise<QRCodeType> {
  const idUtilisateur = Number(userId);
  if (!Number.isFinite(idUtilisateur)) {
    throw new HTTPException(400, { message: "Invalid user id" });
  }

  const row = await d1First<QRCodeRow>(
    env,
    "SELECT * FROM qrcodes WHERE public_id = ? AND id_utilisateur = ?",
    publicId,
    idUtilisateur,
  );
  if (!row) {
    throw new HTTPException(404, { message: "QR code not found" });
  }
  return toPublicQR(env, row);
}

export async function updateQRCode(
  env: AppEnv["Bindings"],
  userId: string,
  qrId: string,
  input: UpdateQRCodeInput,
): Promise<QRCodeType> {
  const id = Number(qrId);
  const idUtilisateur = Number(userId);
  if (!Number.isFinite(id) || !Number.isFinite(idUtilisateur)) {
    throw new HTTPException(400, { message: "Invalid QR code id" });
  }

  const existing = await d1First<QRCodeRow>(
    env,
    "SELECT * FROM qrcodes WHERE id = ? AND id_utilisateur = ?",
    id,
    idUtilisateur,
  );
  if (!existing) {
    throw new HTTPException(404, { message: "QR code not found" });
  }

  const updates: Partial<QRCodeRow> = {};
  const updateFields: string[] = [];
  const updateParams: D1BindValue[] = [];

  if (input.idFiche !== undefined) {
    if (existing.est_dynamique !== 1) {
      throw new HTTPException(400, {
        message: "Un QR statique ne peut pas être lié à une fiche",
      });
    }
    if (input.idFiche === null) {
      updates.id_fiche = null;
    } else {
      const fiche = await chargerFichePourQr(env, userId, input.idFiche);
      updates.id_fiche = fiche.idInterne;
      updates.type_contenu = "url";
      updates.contenu = construireUrlPublique(env, fiche.publicId);
    }
  }

  if (input.contenu !== undefined) {
    if (existing.est_dynamique === 1) {
      const typeContenu =
        (input.typeContenu as TypeContenuQR | undefined) ??
        (detectTypeContenu(input.contenu) as TypeContenuQR);
      updates.type_contenu = typeContenu;
      updates.contenu = preparerContenuDynamique(typeContenu, input.contenu);
    } else {
      updates.contenu = input.contenu;
    }
  }
  if (input.nom !== undefined) updates.nom = input.nom;
  if (input.dateExpiration !== undefined) {
    if (input.dateExpiration && existing.est_dynamique !== 1) {
      throw new HTTPException(400, { message: "Seul un QR dynamique peut expirer" });
    }
    updates.date_expiration = input.dateExpiration
      ? new Date(input.dateExpiration).toISOString()
      : null;
  }
  if (input.estActif !== undefined) updates.est_actif = input.estActif ? 1 : 0;
  if (input.parametres) {
    const merged = {
      ...parseParameters(existing.parametres),
      ...input.parametres,
    };
    updates.parametres = JSON.stringify(merged);
  }

  if (Object.keys(updates).length === 0) {
    return toPublicQR(env, existing);
  }

  for (const [key, value] of Object.entries(updates)) {
    updateFields.push(`${key} = ?`);
    updateParams.push(value as D1BindValue);
  }
  updateParams.push(id);

  await d1Run(
    env,
    `UPDATE qrcodes SET ${updateFields.join(", ")} WHERE id = ?`,
    ...updateParams,
  );

  const updated: QRCodeRow = { ...existing, ...updates };

  // Regenerate QR image if dynamic content changed or design changed
  if (
    (existing.est_dynamique === 1 && input.contenu !== undefined) ||
    input.parametres
  ) {
    const baseUrl =
      env.API_BASE_URL?.replace(/\/$/, "") ?? "https://api.free-qrcode.app";
    const qrContent =
      existing.est_dynamique === 1 && existing.alias_court
        ? `${baseUrl}/q/${existing.alias_court}`
        : updated.contenu;
    const parametres = parseParameters(updated.parametres);
    const { buffer, mimeType, extension } = await generateQRCodeImage(
      qrContent,
      parametres,
    );
    const key = buildQRImageKey(userId, qrId, extension);
    if (env.QR_IMAGES) {
      await uploadQRImage(env.QR_IMAGES, key, buffer, mimeType);
      updated.url_image = getPublicR2Url(env, key);
      await d1Run(
        env,
        "UPDATE qrcodes SET url_image = ? WHERE id = ?",
        updated.url_image,
        id,
      );
    }
  }

  return toPublicQR(env, updated);
}

export async function deleteQRCode(
  env: AppEnv["Bindings"],
  userId: string,
  qrId: string,
): Promise<void> {
  const id = Number(qrId);
  const idUtilisateur = Number(userId);
  if (!Number.isFinite(id) || !Number.isFinite(idUtilisateur)) {
    throw new HTTPException(400, { message: "Invalid QR code id" });
  }

  const row = await d1First<QRCodeRow>(
    env,
    "SELECT * FROM qrcodes WHERE id = ? AND id_utilisateur = ?",
    id,
    idUtilisateur,
  );
  if (!row) {
    throw new HTTPException(404, { message: "QR code not found" });
  }

  await d1Run(env, "DELETE FROM qrcodes WHERE id = ?", id);

  if (row.url_image && env.QR_IMAGES) {
    const parametres = parseParameters(row.parametres);
    const key = buildQRImageKey(
      userId,
      qrId,
      parametres.formatImage === "svg" ? "svg" : "png",
    );
    await deleteQRImage(env.QR_IMAGES, key).catch(() => undefined);
  }
}

export async function resolveQRByAlias(
  env: AppEnv["Bindings"],
  alias: string,
): Promise<QRCodeType> {
  const row = await d1First<QRCodeRow>(
    env,
    "SELECT * FROM qrcodes WHERE alias_court = ? AND est_dynamique = 1",
    alias,
  );
  if (!row) {
    throw new HTTPException(404, { message: "QR code not found or inactive" });
  }
  if (row.est_actif !== 1) {
    throw new HTTPException(404, { message: "QR code not found or inactive" });
  }
  return toPublicQR(env, row);
}

export { toPublicQR };
