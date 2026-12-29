import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestApp, createTestEnv, createVerifiedUser, makeRequest } from "./setup.js";
import { cheminPublic, construireDocument, OPERATIONS, ROUTES_INTERNES } from "../src/openapi/document.js";
import { TRADUCTIONS, traduireDocument } from "../src/openapi/anglais.js";
import * as R from "../src/openapi/reponses.js";
import { sha256 } from "../src/services/auth.js";

const app = createTestApp();
const MOT_DE_PASSE = "StrongPass123!";

describe("OpenAPI", () => {
  it("contrat à jour (sinon : pnpm openapi)", async () => {
    await expect(`${JSON.stringify(construireDocument(), null, 2)}\n`).toMatchFileSnapshot("../openapi.json");
    await expect(`${JSON.stringify(traduireDocument(construireDocument()), null, 2)}\n`).toMatchFileSnapshot("../openapi.en.json");
  });

  it("traduit tout, sans traduction orpheline ni changement de structure", () => {
    const francais = construireDocument();
    const source = JSON.stringify(francais);
    const orphelines = Object.keys(TRADUCTIONS).filter((t) => !source.includes(JSON.stringify(t)));
    expect(orphelines).toEqual([]);
    const cles = (v: unknown): unknown =>
      Array.isArray(v) ? v.map(cles) : v && typeof v === "object" ? Object.entries(v).map(([k, x]) => [k, cles(x)]) : 0;
    expect(cles(traduireDocument(francais))).toEqual(cles(francais));
  });

  it("décrit chaque route, sans en inventer", () => {
    const internes = (r: string) => ROUTES_INTERNES.some((i) => i.test(r) || i.test(r.replace(" /v1/", " /")));
    const toutes = new Set(
      app.routes
        .filter((r) => r.method !== "ALL")
        .map((r) => `${r.method} ${r.path.replace(/:(\w+)/g, "{$1}")}`)
        .filter((r) => !internes(r)),
    );
    // Un chemin sans version n'est qu'un alias de son équivalent /v1.
    const reelles = [...toutes].filter((r) => !toutes.has(r.replace(" /", " /v1/")));
    const decrites = OPERATIONS.map((op) => `${op.methode.toUpperCase()} ${cheminPublic(op)}`);
    expect([...decrites].sort()).toEqual([...reelles].sort());
    expect(new Set(OPERATIONS.map((op) => op.id)).size).toBe(OPERATIONS.length);
  });

  it("donne des exemples acceptés par la validation", () => {
    for (const op of OPERATIONS) {
      if (op.corps) expect(op.corps.safeParse(op.exemple).error, op.id).toBeUndefined();
    }
  });

  describe("réponses réelles", () => {
    let ctx: ReturnType<typeof createTestEnv>;
    let jeton = "";
    let idUtilisateur = 0;
    const vues = new Set<string>();

    beforeAll(async () => {
      ctx = createTestEnv();
      const user = await createVerifiedUser(ctx.env, "doc@example.com", MOT_DE_PASSE, "Doc");
      idUtilisateur = Number(user.id);
    });
    afterAll(() => ctx.cleanup());

    /** Appelle une opération documentée et vérifie statut, type et forme. */
    async function appeler(
      id: string,
      options: { params?: Record<string, string>; query?: string; body?: unknown; headers?: Record<string, string>; cookies?: string } = {},
    ) {
      const op = OPERATIONS.find((o) => o.id === id)!;
      const chemin = cheminPublic(op).replace(/\{(\w+)\}/g, (_, nom: string) => options.params![nom]);
      const res = await makeRequest(app, ctx.env, op.methode.toUpperCase(), chemin + (options.query ?? ""), {
        headers: options.headers ?? { Authorization: `Bearer ${jeton}` },
        body: options.body ?? op.exemple,
        cookies: options.cookies,
      });
      vues.add(id);
      expect(res.status, id).toBe(op.statut ?? 200);
      if (op.fichiers) expect(op.fichiers, id).toContain(res.headers.get("Content-Type")!.split(";")[0]);
      if (!op.reponse) return { res, json: null };
      const json = await res.json();
      expect(R[op.reponse].safeParse(json).error, id).toBeUndefined();
      return { res, json: json as any };
    }

    const jetonEmail = async (type: string) => {
      const token = `jeton-${type}`;
      await ctx.env.DB.prepare(
        "INSERT INTO tokens_email (public_id, id_utilisateur, token_hash, type, date_expiration) VALUES (?, ?, ?, ?, ?)",
      )
        .bind(crypto.randomUUID(), idUtilisateur, await sha256(token), type, new Date(Date.now() + 3.6e6).toISOString())
        .run();
      return token;
    };

    it("respectent les schémas publiés", async () => {
      // Session
      await appeler("inscription");
      const connexion = await appeler("connexion", { body: { email: "doc@example.com", motDePasse: MOT_DE_PASSE } });
      jeton = connexion.json.accessToken;
      const refresh = /refreshToken=([^;]+)/.exec(connexion.res.headers.get("Set-Cookie")!)![1];
      await appeler("renouvelerSession", { cookies: `refreshToken=${refresh}`, headers: {} });

      // Clés API
      const cle = (await appeler("creerCleApi", {
        body: { nom: "Doc", permissions: ["qrcodes:read", "qrcodes:create", "qrcodes:update", "qrcodes:delete", "stats:read", "fiches:read", "fiches:create", "fiches:update", "fiches:delete"] },
      })).json;
      const parCle = { "X-API-Key": cle.cle };
      await appeler("listerClesApi");
      await appeler("lireCleApi", { params: { id: cle.id } });

      // QR codes, uniquement avec la clé
      const qr = (await appeler("creerQRCode", { headers: parCle })).json;
      const params = { id: qr.id };
      await appeler("creerLot", { headers: parCle });
      await appeler("listerQRCodes", { headers: parCle });
      await appeler("lireQRCode", { params, headers: parCle });
      await appeler("modifierQRCode", { params, headers: parCle });
      await appeler("telechargerQRCode", { params, headers: parCle, query: "?format=svg" });
      await appeler("enregistrerRoutage", { params, headers: parCle });
      const scan = await makeRequest(app, ctx.env, "GET", `/q/${qr.aliasCourt}`);
      expect(scan.status).toBe(302);
      await appeler("lireRoutage", { params, headers: parCle });
      const simulation = (await appeler("simulerRoutage", { params, headers: parCle })).json;
      expect(simulation.varianteId).toBe("midi");
      const stats = (await appeler("statistiquesQRCode", { params, headers: parCle })).json;
      expect(stats.totalScans).toBe(1);
      const parVariante = (await appeler("statistiquesRoutage", { params, headers: parCle })).json;
      expect(parVariante.variantes).toHaveLength(1);
      await appeler("exporterStatistiquesRoutage", { params, headers: parCle });
      await appeler("supprimerRoutage", { params, headers: parCle });

      // Contenu servi directement
      const texte = await makeRequest(app, ctx.env, "POST", "/qrcodes", {
        headers: parCle, body: { type: "dynamique", contenu: "Bonjour", typeContenu: "texte" },
      });
      await appeler("scannerQR", { params: { aliasCourt: ((await texte.json()) as any).aliasCourt }, headers: {} });

      // Public
      await appeler("apercuQR", { query: "?content=https%3A%2F%2Fexample.com", headers: {} });
      await appeler("sante", { headers: {} });

      // Fiches et galerie, avec la clé
      const modele = (await appeler("creerModeleFiche", { headers: parCle })).json;
      await appeler("listerModelesFiche", { headers: parCle });
      await appeler("lireModeleFiche", { params: { id: modele.id }, headers: parCle });
      await appeler("modifierModeleFiche", { params: { id: modele.id }, headers: parCle });
      const fiche = (await appeler("creerFiche", { headers: parCle })).json;
      await appeler("listerFiches", { headers: parCle });
      await appeler("lireFiche", { params: { id: fiche.id }, headers: parCle });
      await appeler("modifierFiche", { params: { id: fiche.id }, headers: parCle });
      await appeler("lireFichePublique", { params: { publicId: fiche.id }, headers: {} });
      await appeler("telechargerVCard", { params: { publicId: fiche.id }, headers: {} });
      await appeler("supprimerFiche", { params: { id: fiche.id }, headers: parCle });
      await appeler("supprimerModeleFiche", { params: { id: modele.id }, headers: parCle });

      // Galerie
      await ctx.env.DB.prepare(
        "INSERT INTO modeles (public_id, id_utilisateur, nom, type_contenu, parametres_par_defaut, est_public, date_creation) VALUES (?, ?, 'Menu', 'url', '{}', 1, ?)",
      ).bind("modele-doc", idUtilisateur, new Date().toISOString()).run();
      expect((await appeler("listerModelesQR", { headers: parCle })).json.data.map((m: { id: string }) => m.id)).toContain("modele-doc");
      await appeler("lireModeleQR", { params: { publicId: "modele-doc" }, headers: parCle });

      // Compte
      await appeler("ajouterJournal", { body: { idQRCode: Number(qr.id), action: "activation", nouvelleValeur: { estActif: true } } });
      await appeler("listerJournal", { query: `?idQRCode=${qr.id}` });
      expect((await appeler("tableauDeBord")).json.recentQRCodes.length).toBeGreaterThan(0);
      await appeler("lireProfil");
      await appeler("modifierProfil");
      const sessions = (await appeler("listerSessions")).json;
      await appeler("revoquerSession", { params: { id: String(sessions[0].id) } });
      await appeler("revoquerAutresSessions");
      await appeler("supprimerQRCode", { params, headers: parCle });
      await appeler("revoquerCleApi", { params: { id: cle.id } });

      // E-mails
      await appeler("verifierEmail", { body: { token: await jetonEmail("verification") } });
      await appeler("motDePasseOublie");
      await appeler("reinitialiserMotDePasse", { body: { token: await jetonEmail("reinitialisation"), motDePasse: MOT_DE_PASSE } });
      await appeler("deconnexion");

      expect(OPERATIONS.map((op) => op.id).filter((id) => !vues.has(id))).toEqual([]);
    }, 60_000);

    it("respectent le format d'erreur publié", async () => {
      const introuvable = await makeRequest(app, ctx.env, "GET", "/public/fiches/inconnue");
      expect(introuvable.status).toBe(404);
      expect(R.Erreur.safeParse(await introuvable.json()).error).toBeUndefined();
      const invalide = await makeRequest(app, ctx.env, "GET", "/preview/qr");
      expect(invalide.status).toBe(400);
      expect(R.ErreurValidation.safeParse(await invalide.json()).error).toBeUndefined();
    });

    it("GET /openapi.json est lisible depuis toute origine", async () => {
      const res = await makeRequest(app, ctx.env, "GET", "/openapi.json", { headers: { Origin: "https://editor.example" } });
      expect(res.headers.get("Access-Control-Allow-Origin")).toBe("*");
      expect(((await res.json()) as { openapi: string }).openapi).toBe("3.0.3");
    });
  });
});
