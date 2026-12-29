// Forme des réponses publiques. Ces schémas ne filtrent rien à l'exécution :
// ils servent à la documentation et sont confrontés aux vraies réponses de
// l'API dans tests/openapi.test.ts (mode strict).
import { z } from "zod";
import { schemaFicheSchema, valeursFicheSchema } from "../validators/fiche.js";
import { routingConfigSchema } from "../validators/routing.js";

const date = z.string().describe("Date ISO 8601");
const comptage = z.record(z.number().int());
const typeContenu = z.enum(["url", "texte", "email", "telephone", "sms", "wifi", "vcard", "geo", "pdf"]);

const design = z
  .object({
    couleur: z.string().optional(),
    background: z.string().optional(),
    logoUrl: z.string().optional(),
    taille: z.number().int().optional(),
    correction: z.enum(["L", "M", "Q", "H"]).optional(),
    cadre: z.boolean().optional(),
    formatImage: z.enum(["png", "svg", "pdf"]).optional(),
  })
  .catchall(z.unknown());

const page = <T extends z.ZodTypeAny>(element: T) =>
  z
    .object({
      data: z.array(element),
      total: z.number().int(),
      page: z.number().int(),
      limit: z.number().int(),
      hasNext: z.boolean(),
    })
    .strict();

const liste = <T extends z.ZodTypeAny>(element: T) =>
  z.object({ data: z.array(element), total: z.number().int() }).strict();

export const Erreur = z
  .object({
    error: z.object({ code: z.string().describe("HTTP_<statut> ou INTERNAL_ERROR"), message: z.string() }).strict(),
    requestId: z.string().describe("À communiquer si vous signalez un problème"),
  })
  .strict();

export const ErreurValidation = z
  .object({
    success: z.literal(false),
    error: z.object({
      name: z.literal("ZodError"),
      issues: z.array(
        z
          .object({ code: z.string(), message: z.string(), path: z.array(z.union([z.string(), z.number()])) })
          .passthrough(),
      ),
    }),
  })
  .strict();

export const Succes = z.object({ success: z.literal(true) }).strict();
export const SuccesMessage = z.object({ success: z.literal(true), message: z.string() }).strict();

export const QRCode = z
  .object({
    id: z.string().describe("Identifiant numérique, sous forme de texte"),
    idUtilisateur: z.string(),
    nom: z.string().optional().describe("Nom interne, jamais visible au scan"),
    contenu: z.string().describe("Contenu encodé, ou destination actuelle d'un QR dynamique"),
    typeContenu,
    estDynamique: z.boolean(),
    aliasCourt: z.string().optional().describe("QR dynamique uniquement : l'adresse imprimée est /q/{aliasCourt}"),
    parametres: design,
    estActif: z.boolean(),
    dateCreation: date,
    dateExpiration: date.optional(),
    nombreScansTotal: z.number().int(),
    urlImage: z.string().optional().describe("URL signée et temporaire, absente après une création en lot. Préférez /download"),
    idModele: z.string().optional(),
    idFiche: z.string().optional().describe("UUID de la fiche liée"),
  })
  .strict();
export const PageQRCodes = page(QRCode);
export const LotQRCodes = liste(QRCode);

const periode = z.object({ from: z.string().optional(), to: z.string().optional() }).strict();

export const Statistiques = z
  .object({
    idQrCode: z.string(),
    periode,
    totalScans: z.number().int(),
    scansUniques: z.number().int(),
    evolution: z.array(
      z.object({ date: z.string(), scans: z.number().int(), scansUniques: z.number().int() }).strict(),
    ),
    pays: comptage.describe("Nombre de scans par pays"),
    appareils: comptage.describe("Nombre de scans par famille d'appareil"),
  })
  .strict();

export const EtatRoutage = z
  .object({
    reglesRoutage: z.nullable(routingConfigSchema),
    fuseau: z.string(),
    estDynamique: z.boolean(),
    contenu: z.string(),
    limites: z
      .object({
        plan: z.enum(["gratuit", "pro"]),
        proOnly: z.boolean(),
        autorise: z.boolean(),
        variantes: z.number().int().nullable().describe("null = illimité"),
        regles: z.number().int().nullable().describe("null = illimité"),
      })
      .strict(),
  })
  .strict();

const varianteId = z.union([z.string(), z.array(z.string())]);

export const Simulation = z
  .object({
    varianteId: z.string(),
    libelle: z.string(),
    contenu: z.string().describe("Destination qui serait servie"),
    regleId: z.string().nullable().describe("null si la variante par défaut est servie"),
    raison: z.string(),
    contexte: z
      .object({
        pays: z.string().optional(),
        ville: z.string().optional(),
        langue: z.string().optional(),
        appareil: z.enum(["mobile", "tablet", "desktop"]).optional(),
        date: date.optional(),
        scansTotal: z.number().int(),
        scansAppareil: z.number().int().optional(),
      })
      .strict(),
    trace: z.array(
      z
        .object({
          regleId: z.string(),
          priorite: z.number().int(),
          varianteId,
          correspond: z.boolean(),
          motif: z.string(),
        })
        .strict(),
    ),
  })
  .strict();

export const StatistiquesRoutage = z
  .object({
    periode,
    totalScans: z.number().int(),
    scansUniques: z.number().int(),
    variantes: z.array(
      z
        .object({
          varianteId: z.string().nullable().describe("null = scans enregistrés sans routage"),
          libelle: z.string(),
          scans: z.number().int(),
          scansUniques: z.number().int(),
          part: z.number().describe("Part du total, de 0 à 1"),
          langues: comptage,
          pays: comptage,
          supprimee: z.boolean(),
        })
        .strict(),
    ),
    alertes: z.array(
      z
        .object({ type: z.literal("variante_morte"), varianteId: z.string(), libelle: z.string(), message: z.string() })
        .strict(),
    ),
  })
  .strict();

export const Utilisateur = z
  .object({
    id: z.string(),
    email: z.string(),
    nom: z.string(),
    estVerifie: z.boolean(),
    consentementMarketing: z.boolean(),
    dateInscription: date,
    role: z.enum(["utilisateur", "admin"]),
  })
  .strict();
export const UtilisateurModifie = Utilisateur.extend({ success: z.literal(true) }).strict();

const expiresAt = z.number().int().describe("Expiration de accessToken, en secondes Unix");
export const Session = z.object({ accessToken: z.string(), expiresAt, user: Utilisateur }).strict();
export const SessionRenouvelee = z.object({ accessToken: z.string(), expiresAt }).strict();
export const SessionsActives = z.array(
  z
    .object({
      id: z.number().int(),
      userAgent: z.string().nullable(),
      ip: z.string().nullable(),
      createdAt: date.nullable(),
      lastUsedAt: date.nullable(),
      expiresAt: date.nullable(),
    })
    .strict(),
);

export const CleApi = z
  .object({
    id: z.string().uuid(),
    idUtilisateur: z.string(),
    nom: z.string(),
    prefix: z.string().describe("Début de la clé, pour la reconnaître"),
    permissions: z.array(z.string()),
    dateCreation: date,
    dateExpiration: date.optional(),
    derniereUtilisation: date.optional(),
  })
  .strict();
export const CleApiCreee = CleApi.extend({
  cle: z.string().describe("Clé complète, affichée une seule fois"),
}).strict();
export const ListeClesApi = z.object({ data: z.array(CleApi) }).strict();

export const FicheModele = z
  .object({
    id: z.string().uuid(),
    idUtilisateur: z.string(),
    nom: z.string(),
    description: z.string().optional(),
    schema: schemaFicheSchema,
    version: z.number().int(),
    estPublic: z.boolean(),
    dateCreation: date,
    dateModification: date.nullable().optional(),
  })
  .strict();
export const ListeFichesModeles = liste(FicheModele);

export const Fiche = z
  .object({
    id: z.string().uuid(),
    idUtilisateur: z.string(),
    idModele: z.string().uuid().optional(),
    titre: z.string(),
    schema: schemaFicheSchema,
    valeurs: valeursFicheSchema,
    version: z.number().int().describe("Augmente à chaque modification"),
    estActive: z.boolean(),
    dateCreation: date,
    dateModification: date.nullable().optional(),
  })
  .strict();
export const PageFiches = page(Fiche);

export const FichePublique = z
  .object({
    publicId: z.string().uuid(),
    titre: z.string(),
    schema: schemaFicheSchema,
    valeurs: valeursFicheSchema,
    version: z.number().int(),
    dateModification: date.nullable().optional(),
  })
  .strict();

export const ModeleQR = z
  .object({
    id: z.string(),
    nom: z.string(),
    description: z.string().optional(),
    typeContenu,
    parametresParDefaut: design,
    estPublic: z.literal(true),
    dateCreation: date,
  })
  .strict();
export const ListeModelesQR = liste(ModeleQR);

export const EntreeJournal = z
  .object({
    id: z.number().int(),
    publicId: z.string().uuid(),
    idQRCode: z.number().int(),
    idUtilisateur: z.number().int(),
    action: z.enum(["modification_cible", "activation", "desactivation", "suppression"]),
    ancienneValeur: z.record(z.unknown()).optional(),
    nouvelleValeur: z.record(z.unknown()).optional(),
    date,
  })
  .strict();
export const ListeJournal = liste(EntreeJournal);

export const TableauDeBord = z
  .object({
    totalQRCodes: z.number().int(),
    scans7j: z.number().int(),
    scansUniques7j: z.number().int(),
    totalScans: z.number().int(),
    topQRcodes: z.array(
      z
        .object({
          id: z.number().int(),
          nom: z.string().describe("Nom du QR code, ou son contenu à défaut"),
          contenu: z.string(),
          scansTotal: z.number().int(),
          aliasCourt: z.string().nullable(),
          estDynamique: z.boolean(),
          dateCreation: date,
        })
        .strict(),
    ),
    recentQRCodes: z.array(
      z
        .object({
          id: z.number().int(),
          nom: z.string().describe("Nom du QR code, ou son contenu à défaut"),
          contenu: z.string(),
          aliasCourt: z.string().nullable(),
          typeContenu,
          dateCreation: date,
          estActif: z.boolean(),
          estDynamique: z.boolean(),
        })
        .strict(),
    ),
  })
  .strict();
