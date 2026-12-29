// Source de apps/api/openapi.json (régénérer : `pnpm openapi`).
// Les corps et paramètres viennent des schémas Zod utilisés par les routes ;
// tests/openapi.test.ts échoue si une route n'est ni décrite ici ni interne.
import type { z } from "zod";
import { zodToJsonSchema } from "zod-to-json-schema";
import * as auth from "../routes/auth.js";
import { createApiKeySchema } from "../routes/api-keys.js";
import { createLogSchema, listLogsQuerySchema } from "../routes/logs.js";
import { routingStatsQuerySchema } from "../routes/routing.js";
import { statsQuerySchema } from "../routes/stats.js";
import * as vFiche from "../validators/fiche.js";
import * as vQr from "../validators/qrcode.js";
import { routingConfigSchema, routingSimulationSchema } from "../validators/routing.js";
import { updateMeSchema } from "../validators/user.js";
import * as R from "./reponses.js";

type Permission = "qrcodes:read" | "qrcodes:create" | "qrcodes:update" | "qrcodes:delete" | "stats:read" | "fiches:read" | "fiches:create" | "fiches:update" | "fiches:delete";
type NomSchema = Exclude<keyof typeof R, "Erreur" | "ErreurValidation">;

export interface Operation {
  id: string;
  methode: "get" | "post" | "put" | "patch" | "delete";
  /** Sans version : voir `cheminPublic`. */
  chemin: string;
  tag: string;
  titre: string;
  description?: string;
  /** Une permission = clé API ou session ; "session" = jeton seulement. */
  acces: Permission | "session" | "public" | "cookie";
  parametres?: Record<string, string>;
  query?: z.ZodTypeAny;
  corps?: z.ZodTypeAny;
  exemple?: unknown;
  statut?: number;
  reponse?: NomSchema;
  /** Types MIME d'une réponse qui n'est pas du JSON. */
  fichiers?: string[];
  reponsesEnPlus?: Record<number, string>;
  erreurs?: Record<number, string>;
}

const ID_QR = { id: "Identifiant numérique du QR code" };
const QR_INTROUVABLE = "QR code introuvable, ou appartenant à un autre compte";
const FICHE_INTROUVABLE = "Fiche introuvable";
const MODELE_INTROUVABLE = "Modèle de fiche introuvable";

const exempleSchemaFiche = {
  version: 1,
  nature: "carte",
  champs: [
    { cle: "prenom", libelle: "Prénom", type: "texte", obligatoire: true },
    { cle: "nom", libelle: "Nom", type: "texte", obligatoire: true },
    { cle: "telephone", libelle: "Téléphone", type: "telephone" },
  ],
};

const exempleRoutage = {
  version: 1,
  actif: true,
  fuseau: "Africa/Brazzaville",
  defaut: "accueil",
  variantes: [
    { id: "accueil", libelle: "Site", typeSortie: "url", contenu: "https://example.com" },
    { id: "midi", libelle: "Menu du midi", typeSortie: "url", contenu: "https://example.com/midi" },
  ],
  regles: [
    {
      id: "regle-midi",
      priorite: 1,
      varianteId: "midi",
      conditions: { jours: [1, 2, 3, 4, 5], heureMin: "11:30", heureMax: "14:30" },
    },
  ],
};

export const TAGS = [
  { name: "QR codes", description: "Créer, lister, modifier et télécharger vos QR codes." },
  { name: "Statistiques", description: "Suivre les scans d'un QR code." },
  {
    name: "Routage",
    description: "Envoyer un même QR dynamique vers des destinations différentes selon l'heure, le pays, la langue ou l'appareil.",
  },
  { name: "Public", description: "Adresses ouvertes, sans authentification." },
  { name: "Fiches", description: "Pages publiques (cartes de visite, documents) à relier à un QR code." },
  { name: "Modèles de QR", description: "Galerie de styles prêts à l'emploi." },
  { name: "Clés API", description: "Gérer vos clés. Session requise : une clé ne peut pas en créer une autre." },
  { name: "Compte", description: "Profil, sessions, journal et tableau de bord. Session requise." },
  { name: "Authentification", description: "Ouvrir et renouveler une session." },
];

export const OPERATIONS: Operation[] = [
  // --- QR codes
  {
    id: "listerQRCodes", methode: "get", chemin: "/qrcodes", tag: "QR codes", titre: "Lister vos QR codes",
    description: "Du plus récent au plus ancien.", acces: "qrcodes:read", query: vQr.listQRCodesSchema, reponse: "PageQRCodes",
  },
  {
    id: "creerQRCode", methode: "post", chemin: "/qrcodes", tag: "QR codes", titre: "Créer un QR code",
    description:
      "Statique par défaut. Avec `type: \"dynamique\"`, le QR encode une adresse courte et sa destination reste modifiable après impression. Fournissez `contenu` ou `idFiche`, pas les deux ; avec `idFiche`, le QR est toujours dynamique. `dateExpiration` ne concerne que les QR dynamiques : passé cette date, le scan répond 410. `aliasCourt` choisit l'adresse imprimée ; il est définitif, et la requête répond 409 s'il est déjà pris.",
    acces: "qrcodes:create", corps: vQr.createQRCodeSchema,
    exemple: { nom: "Menu terrasse", type: "dynamique", contenu: "https://example.com/menu", typeContenu: "url", design: { couleur: "#161812", correction: "Q" } },
    statut: 201, reponse: "QRCode",
    erreurs: { 404: FICHE_INTROUVABLE, 409: "La fiche est archivée, ou l'alias est déjà pris" },
  },
  {
    id: "creerLot", methode: "post", chemin: "/qrcodes/lot", tag: "QR codes", titre: "Créer des QR codes en lot",
    description:
      "De 1 à 100 QR codes, renvoyés dans l'ordre d'envoi. Tout est créé, ou rien : une seule entrée invalide annule le lot. Les images se récupèrent ensuite avec `/download`.",
    acces: "qrcodes:create", corps: vQr.createLotSchema,
    exemple: {
      qrcodes: [
        { nom: "Table 1", type: "dynamique", contenu: "https://example.com/table/1" },
        { nom: "Table 2", type: "dynamique", contenu: "https://example.com/table/2" },
      ],
    },
    statut: 201, reponse: "LotQRCodes",
  },
  {
    id: "lireQRCode", methode: "get", chemin: "/qrcodes/{id}", tag: "QR codes", titre: "Lire un QR code",
    acces: "qrcodes:read", parametres: ID_QR, reponse: "QRCode", erreurs: { 400: "Identifiant invalide", 404: QR_INTROUVABLE },
  },
  {
    id: "modifierQRCode", methode: "patch", chemin: "/qrcodes/{id}", tag: "QR codes", titre: "Modifier un QR code",
    description:
      "Sur un QR dynamique, la nouvelle destination s'applique dès le prochain scan, sans réimprimer. Un QR statique déjà imprimé garde le contenu qu'il encode. `idFiche: null` délie la fiche ; `nom: null` et `dateExpiration: null` effacent ces valeurs.",
    acces: "qrcodes:update", parametres: ID_QR, corps: vQr.updateQRCodeSchema, exemple: { contenu: "https://example.com/menu-ete" },
    reponse: "QRCode", erreurs: { 404: "QR code ou fiche introuvable", 409: "La fiche est archivée" },
  },
  {
    id: "supprimerQRCode", methode: "delete", chemin: "/qrcodes/{id}", tag: "QR codes", titre: "Supprimer un QR code",
    description: "Définitif : les QR dynamiques déjà imprimés cessent de fonctionner. Pour une coupure temporaire, modifiez `estActif`.",
    acces: "qrcodes:delete", parametres: ID_QR, statut: 204, erreurs: { 400: "Identifiant invalide", 404: QR_INTROUVABLE },
  },
  {
    id: "telechargerQRCode", methode: "get", chemin: "/qrcodes/{id}/download", tag: "QR codes", titre: "Télécharger l'image",
    acces: "qrcodes:read", parametres: ID_QR, query: vQr.downloadQRCodeSchema,
    fichiers: ["image/png", "image/svg+xml", "application/pdf"], erreurs: { 404: QR_INTROUVABLE },
  },
  // --- Statistiques
  {
    id: "statistiquesQRCode", methode: "get", chemin: "/qrcodes/{id}/stats", tag: "Statistiques", titre: "Statistiques de scans",
    description: "Dates au format AAAA-MM-JJ, bornes incluses, en UTC. Sans dates : tout l'historique.",
    acces: "stats:read", parametres: ID_QR, query: statsQuerySchema, reponse: "Statistiques",
    erreurs: { 403: "Permission manquante, ou QR code d'un autre compte", 404: "QR code introuvable" },
  },
  // --- Routage
  {
    id: "lireRoutage", methode: "get", chemin: "/qrcodes/{id}/routage", tag: "Routage", titre: "Lire le routage",
    acces: "qrcodes:read", parametres: ID_QR, reponse: "EtatRoutage", erreurs: { 400: "Identifiant invalide", 404: QR_INTROUVABLE },
  },
  {
    id: "enregistrerRoutage", methode: "put", chemin: "/qrcodes/{id}/routage", tag: "Routage", titre: "Enregistrer le routage",
    description:
      "Remplace toute la configuration. Les règles sont évaluées par `priorite` croissante, la première qui correspond gagne ; sinon `defaut` est servi. QR dynamiques uniquement. Un routage actif exige au moins deux variantes.",
    acces: "qrcodes:update", parametres: ID_QR, corps: routingConfigSchema, exemple: exempleRoutage, reponse: "EtatRoutage",
    erreurs: { 402: "Routage réservé au plan Pro (limite non active aujourd'hui)", 404: QR_INTROUVABLE },
  },
  {
    id: "supprimerRoutage", methode: "delete", chemin: "/qrcodes/{id}/routage", tag: "Routage", titre: "Supprimer le routage",
    description: "Le QR code retrouve sa destination habituelle.", acces: "qrcodes:update", parametres: ID_QR, reponse: "EtatRoutage",
    erreurs: { 400: "Identifiant invalide", 404: QR_INTROUVABLE },
  },
  {
    id: "simulerRoutage", methode: "post", chemin: "/qrcodes/{id}/routage/simuler", tag: "Routage", titre: "Simuler un scan",
    description: "Indique la destination servie et pourquoi, sans compter de scan. `config` permet de tester une configuration non enregistrée.",
    acces: "qrcodes:read", parametres: ID_QR, corps: routingSimulationSchema,
    exemple: { pays: "CG", langue: "fr", appareil: "mobile", date: "2027-01-04T12:00:00+01:00" }, reponse: "Simulation",
    erreurs: { 404: QR_INTROUVABLE, 422: "La configuration ne permet pas de choisir une destination" },
  },
  {
    id: "statistiquesRoutage", methode: "get", chemin: "/qrcodes/{id}/routage/stats", tag: "Routage", titre: "Scans par variante",
    acces: "stats:read", parametres: ID_QR, query: routingStatsQuerySchema, reponse: "StatistiquesRoutage", erreurs: { 404: QR_INTROUVABLE },
  },
  {
    id: "exporterStatistiquesRoutage", methode: "get", chemin: "/qrcodes/{id}/routage/stats.csv", tag: "Routage",
    titre: "Exporter les scans par variante", acces: "stats:read", parametres: ID_QR, query: routingStatsQuerySchema,
    fichiers: ["text/csv"], erreurs: { 404: QR_INTROUVABLE },
  },
  // --- Public
  {
    id: "apercuQR", methode: "get", chemin: "/preview/qr", tag: "Public", titre: "Aperçu SVG d'un QR code",
    description: "Génère une image sans rien enregistrer. Pensez à encoder `content` dans l'URL.",
    acces: "public", query: vQr.previewQrSchema, fichiers: ["image/svg+xml"],
  },
  {
    id: "scannerQR", methode: "get", chemin: "/q/{aliasCourt}", tag: "Public", titre: "Ouvrir un QR dynamique",
    description:
      "L'adresse encodée dans l'image, appelée à chaque scan. Redirige vers la destination, ou renvoie directement le contenu (vCard, texte, Wi-Fi…). Chaque appel compte comme un scan.",
    acces: "public", parametres: { aliasCourt: "Alias court du QR code" }, fichiers: ["text/plain", "text/vcard"],
    reponsesEnPlus: { 302: "Redirection vers la destination, ou vers la page de consentement si le QR compte les visites par appareil" },
    erreurs: { 404: "QR code inconnu ou désactivé", 410: "QR code expiré" },
  },
  {
    id: "lireFichePublique", methode: "get", chemin: "/public/fiches/{publicId}", tag: "Public", titre: "Lire une fiche publique",
    acces: "public", parametres: { publicId: "UUID de la fiche" }, reponse: "FichePublique",
    erreurs: { 404: FICHE_INTROUVABLE, 410: "Fiche archivée" },
  },
  {
    id: "telechargerVCard", methode: "get", chemin: "/public/fiches/{publicId}/vcf", tag: "Public", titre: "Télécharger la vCard",
    description: "Réservé aux fiches de nature `carte`.", acces: "public", parametres: { publicId: "UUID de la fiche" },
    fichiers: ["text/vcard"], erreurs: { 404: "Fiche introuvable, ou qui n'est pas une carte de visite", 410: "Fiche archivée" },
  },
  {
    id: "sante", methode: "get", chemin: "/health", tag: "Public", titre: "État du service",
    description: "Répond `{\"status\":\"ok\"}`.", acces: "public", fichiers: ["application/json"],
  },
  // --- Fiches
  {
    id: "listerFiches", methode: "get", chemin: "/fiches", tag: "Fiches", titre: "Lister vos fiches", acces: "fiches:read",
    query: vFiche.listFichesSchema, reponse: "PageFiches",
  },
  {
    id: "creerFiche", methode: "post", chemin: "/fiches", tag: "Fiches", titre: "Créer une fiche",
    description: "Fournissez `idModele` ou `schema`. Les clés de `valeurs` correspondent aux `cle` des champs. 16 Ko au maximum.",
    acces: "fiches:create", corps: vFiche.createFicheSchema,
    exemple: { titre: "Carte de Grâce", schema: exempleSchemaFiche, valeurs: { prenom: "Grâce", nom: "Exemple", telephone: "+242060000000" } },
    statut: 201, reponse: "Fiche", erreurs: { 404: MODELE_INTROUVABLE },
  },
  {
    id: "lireFiche", methode: "get", chemin: "/fiches/{id}", tag: "Fiches", titre: "Lire une fiche", acces: "fiches:read",
    parametres: { id: "UUID de la fiche" }, reponse: "Fiche", erreurs: { 404: FICHE_INTROUVABLE },
  },
  {
    id: "modifierFiche", methode: "patch", chemin: "/fiches/{id}", tag: "Fiches", titre: "Modifier une fiche",
    description: "`estActive: false` archive la fiche : sa page publique répond alors 410.", acces: "fiches:update",
    parametres: { id: "UUID de la fiche" }, corps: vFiche.updateFicheSchema, exemple: { titre: "Carte de Grâce (2027)" },
    reponse: "Fiche", erreurs: { 404: FICHE_INTROUVABLE },
  },
  {
    id: "supprimerFiche", methode: "delete", chemin: "/fiches/{id}", tag: "Fiches", titre: "Supprimer une fiche", acces: "fiches:delete",
    parametres: { id: "UUID de la fiche" }, statut: 204, erreurs: { 404: FICHE_INTROUVABLE, 409: "La fiche est encore liée à un QR code" },
  },
  {
    id: "listerModelesFiche", methode: "get", chemin: "/fiches/modeles", tag: "Fiches", titre: "Lister les modèles de fiche",
    acces: "fiches:read", reponse: "ListeFichesModeles",
  },
  {
    id: "creerModeleFiche", methode: "post", chemin: "/fiches/modeles", tag: "Fiches", titre: "Créer un modèle de fiche",
    acces: "fiches:create", corps: vFiche.createFicheModeleSchema, exemple: { nom: "Carte de visite", schema: exempleSchemaFiche },
    statut: 201, reponse: "FicheModele",
  },
  {
    id: "lireModeleFiche", methode: "get", chemin: "/fiches/modeles/{id}", tag: "Fiches", titre: "Lire un modèle de fiche",
    acces: "fiches:read", parametres: { id: "UUID du modèle" }, reponse: "FicheModele", erreurs: { 404: MODELE_INTROUVABLE },
  },
  {
    id: "modifierModeleFiche", methode: "patch", chemin: "/fiches/modeles/{id}", tag: "Fiches", titre: "Modifier un modèle de fiche",
    acces: "fiches:update", parametres: { id: "UUID du modèle" }, corps: vFiche.updateFicheModeleSchema, exemple: { nom: "Carte équipe" },
    reponse: "FicheModele", erreurs: { 404: MODELE_INTROUVABLE },
  },
  {
    id: "supprimerModeleFiche", methode: "delete", chemin: "/fiches/modeles/{id}", tag: "Fiches", titre: "Supprimer un modèle de fiche",
    acces: "fiches:delete", parametres: { id: "UUID du modèle" }, statut: 204, erreurs: { 404: MODELE_INTROUVABLE },
  },
  // --- Modèles de QR
  {
    id: "listerModelesQR", methode: "get", chemin: "/templates/publics", tag: "Modèles de QR", titre: "Lister la galerie",
    description: "200 modèles au maximum.", acces: "qrcodes:read", reponse: "ListeModelesQR",
  },
  {
    id: "lireModeleQR", methode: "get", chemin: "/templates/publics/{publicId}", tag: "Modèles de QR", titre: "Lire un modèle",
    acces: "qrcodes:read", parametres: { publicId: "Identifiant public du modèle" }, reponse: "ModeleQR", erreurs: { 404: "Modèle introuvable" },
  },
  // --- Clés API
  {
    id: "listerClesApi", methode: "get", chemin: "/api-keys", tag: "Clés API", titre: "Lister vos clés", acces: "session", reponse: "ListeClesApi",
  },
  {
    id: "creerCleApi", methode: "post", chemin: "/api-keys", tag: "Clés API", titre: "Créer une clé",
    description: "La clé complète (`cle`) n'est renvoyée qu'ici. Sans `permissions`, la clé ne donne accès à rien.",
    acces: "session", corps: createApiKeySchema, exemple: { nom: "Mon site", permissions: ["qrcodes:read", "qrcodes:create"] },
    statut: 201, reponse: "CleApiCreee",
  },
  {
    id: "lireCleApi", methode: "get", chemin: "/api-keys/{id}", tag: "Clés API", titre: "Lire une clé", acces: "session",
    parametres: { id: "UUID de la clé" }, reponse: "CleApi", erreurs: { 404: "Clé introuvable" },
  },
  {
    id: "revoquerCleApi", methode: "delete", chemin: "/api-keys/{id}", tag: "Clés API", titre: "Révoquer une clé",
    description: "Effet immédiat et définitif.", acces: "session", parametres: { id: "UUID de la clé" }, reponse: "Succes",
    erreurs: { 404: "Clé introuvable" },
  },
  // --- Compte
  { id: "lireProfil", methode: "get", chemin: "/me", tag: "Compte", titre: "Lire votre profil", acces: "session", reponse: "Utilisateur" },
  {
    id: "modifierProfil", methode: "patch", chemin: "/me", tag: "Compte", titre: "Modifier votre profil",
    description: "Pour changer de mot de passe, envoyez `motDePasseActuel` et `nouveauMotDePasse` ensemble.",
    acces: "session", corps: updateMeSchema, exemple: { nom: "Grâce Exemple" }, reponse: "UtilisateurModifie",
    erreurs: { 401: "Session absente ou expirée, ou mot de passe actuel incorrect" },
  },
  {
    id: "listerSessions", methode: "get", chemin: "/me/sessions", tag: "Compte", titre: "Lister vos sessions",
    description: "Les 50 plus récentes.", acces: "session", reponse: "SessionsActives",
  },
  {
    id: "revoquerSession", methode: "delete", chemin: "/me/sessions/{id}", tag: "Compte", titre: "Fermer une session", acces: "session",
    parametres: { id: "Identifiant numérique de la session" }, reponse: "Succes",
    erreurs: { 400: "Identifiant invalide", 404: "Session introuvable" },
  },
  {
    id: "revoquerAutresSessions", methode: "delete", chemin: "/me/sessions", tag: "Compte", titre: "Fermer les autres sessions",
    description: "La session en cours reste ouverte.", acces: "session", reponse: "Succes",
  },
  { id: "tableauDeBord", methode: "get", chemin: "/dashboard", tag: "Compte", titre: "Résumé du compte", acces: "session", reponse: "TableauDeBord" },
  {
    id: "listerJournal", methode: "get", chemin: "/logs", tag: "Compte", titre: "Lire le journal d'un QR code",
    description: "50 entrées par défaut, 200 au maximum.", acces: "session", query: listLogsQuerySchema, reponse: "ListeJournal",
    erreurs: { 403: "QR code d'un autre compte" },
  },
  {
    id: "ajouterJournal", methode: "post", chemin: "/logs", tag: "Compte", titre: "Ajouter une entrée au journal", acces: "session",
    corps: createLogSchema, exemple: { idQRCode: 42, action: "modification_cible", nouvelleValeur: { contenu: "https://example.com" } },
    statut: 201, reponse: "EntreeJournal", erreurs: { 403: "QR code d'un autre compte" },
  },
  // --- Authentification
  {
    id: "inscription", methode: "post", chemin: "/auth/register", tag: "Authentification", titre: "Créer un compte",
    description: "Ouvre une session et envoie un e-mail de vérification.", acces: "public", corps: auth.registerSchema,
    exemple: { email: "grace@example.com", motDePasse: "un-mot-de-passe-long", nom: "Grâce Exemple", consentementMarketing: false },
    statut: 201, reponse: "Session", erreurs: { 409: "Adresse e-mail déjà utilisée" },
  },
  {
    id: "connexion", methode: "post", chemin: "/auth/login", tag: "Authentification", titre: "Se connecter",
    description: "Renvoie `accessToken`, à envoyer dans `Authorization: Bearer`, et pose un cookie `refreshToken`.",
    acces: "public", corps: auth.loginSchema, exemple: { email: "grace@example.com", motDePasse: "un-mot-de-passe-long" },
    reponse: "Session", erreurs: { 401: "Identifiants incorrects" },
  },
  {
    id: "renouvelerSession", methode: "post", chemin: "/auth/refresh", tag: "Authentification", titre: "Renouveler la session",
    description: "Utilise le cookie `refreshToken`, remplacé à chaque appel.", acces: "cookie", reponse: "SessionRenouvelee",
  },
  { id: "deconnexion", methode: "post", chemin: "/auth/logout", tag: "Authentification", titre: "Se déconnecter", acces: "session", reponse: "Succes" },
  {
    id: "verifierEmail", methode: "post", chemin: "/auth/verify-email", tag: "Authentification", titre: "Vérifier l'adresse e-mail",
    acces: "public", corps: auth.verifyEmailSchema, exemple: { token: "jeton-recu-par-email" }, reponse: "Session",
    erreurs: { 400: "Corps invalide, ou jeton inconnu ou expiré", 404: "Compte introuvable" },
  },
  {
    id: "motDePasseOublie", methode: "post", chemin: "/auth/forgot-password", tag: "Authentification", titre: "Demander un nouveau mot de passe",
    description: "La réponse est la même que le compte existe ou non.", acces: "public", corps: auth.forgotPasswordSchema,
    exemple: { email: "grace@example.com" }, reponse: "SuccesMessage",
  },
  {
    id: "reinitialiserMotDePasse", methode: "post", chemin: "/auth/reset-password", tag: "Authentification", titre: "Définir un nouveau mot de passe",
    acces: "public", corps: auth.resetPasswordSchema, exemple: { token: "jeton-recu-par-email", motDePasse: "un-mot-de-passe-long" },
    reponse: "Succes", erreurs: { 400: "Corps invalide, ou jeton inconnu ou expiré" },
  },
];

/** Routes volontairement absentes de la documentation publique. */
export const ROUTES_INTERNES = [
  /^GET \/$/,
  /^GET \/openapi\.json$/,
  /^GET \/me\/health$/,
  /^\w+ \/admin(\/|$)/,
  /^\w+ \/tracking\//,
  /^GET \/r2\//,
  /^\w+ \/c\//,
  /^\w+ \/consentement(\/|$)/,
];

/** Adresse documentée. `/q` est imprimé dans les QR codes : il n'a pas de version. */
export function cheminPublic(op: Operation): string {
  return /^\/(q\/|health$)/.test(op.chemin) ? op.chemin : `/v1${op.chemin}`;
}

type Json = Record<string, unknown>;

/** `z.null()` devient `{enum:["null"]}` : OpenAPI 3.0 attend `nullable` sur un type. */
function corrigerNull(noeud: unknown): unknown {
  if (Array.isArray(noeud)) return noeud.map(corrigerNull);
  if (!noeud || typeof noeud !== "object") return noeud;
  const objet = noeud as Json;
  if (Array.isArray(objet.anyOf)) {
    const estNull = (b: Json) => b.nullable === true && JSON.stringify(b.enum) === '["null"]';
    const branches = objet.anyOf as Json[];
    if (branches.some(estNull)) {
      const [premiere, ...autres] = branches.filter((b) => !estNull(b));
      return { ...objet, anyOf: [{ ...premiere, nullable: true }, ...autres] };
    }
  }
  return Object.fromEntries(Object.entries(objet).map(([cle, valeur]) => [cle, corrigerNull(valeur)]));
}

function versJson(schema: z.ZodTypeAny): Json {
  const { $schema: _ignore, ...json } = zodToJsonSchema(schema, {
    target: "openApi3",
    $refStrategy: "none",
    effectStrategy: "input",
    pipeStrategy: "input",
  }) as Json;
  return corrigerNull(json) as Json;
}

const LIMITE = /^\/(qrcodes|fiches|templates|preview|public)|^\/auth\/(register|login|refresh|forgot-password|reset-password)$/;

function decrire(op: Operation): Json {
  const ref = (nom: string) => ({ $ref: `#/components/schemas/${nom}` });
  const json = (schema: unknown) => ({ "application/json": { schema } });
  const parametres: Json[] = Object.entries(op.parametres ?? {}).map(([name, description]) => ({
    name, in: "path", required: true, description, schema: { type: "string" },
  }));
  if (op.query) {
    const { properties = {}, required = [] } = versJson(op.query) as { properties?: Record<string, Json>; required?: string[] };
    for (const [name, schema] of Object.entries(properties)) {
      parametres.push({ name, in: "query", required: required.includes(name) && schema.default === undefined, schema });
    }
  }

  const statut = op.statut ?? 200;
  const responses: Record<string, Json> = {
    [statut]: {
      description: statut === 201 ? "Créé" : statut === 204 ? "Supprimé, sans contenu" : "Succès",
      ...(op.reponse ? { content: json(ref(op.reponse)) } : {}),
      ...(op.fichiers
        ? {
            content: Object.fromEntries(
              op.fichiers.map((type) => [
                type,
                { schema: type === "application/json" ? { type: "object" } : { type: "string", ...(/^image|pdf/.test(type) ? { format: "binary" } : {}) } },
              ]),
            ),
          }
        : {}),
    },
  };
  for (const [code, description] of Object.entries(op.reponsesEnPlus ?? {})) responses[code] = { description };

  const parCle = op.acces.includes(":");
  const erreurs: Record<string, string> = {
    ...(op.corps || op.query ? { 400: "Requête invalide" } : {}),
    ...(op.acces !== "public" ? { 401: parCle ? "Clé API ou session absente, invalide ou expirée" : "Session absente ou expirée" } : {}),
    ...(parCle ? { 403: "La clé API n'a pas la permission requise" } : {}),
    ...(LIMITE.test(op.chemin) ? { 429: "Trop de requêtes" } : {}),
    ...op.erreurs,
  };
  for (const [code, description] of Object.entries(erreurs)) {
    const validation = code === "400" && (op.corps || op.query);
    responses[code] = {
      description,
      content: json(validation ? { oneOf: [ref("ErreurValidation"), ref("Erreur")] } : ref("Erreur")),
    };
  }

  return {
    operationId: op.id,
    tags: [op.tag],
    summary: op.titre,
    ...(op.description ? { description: op.description } : {}),
    security:
      op.acces === "public" ? [] : op.acces === "cookie" ? [{ cookieRefresh: [] }] : [...(parCle ? [{ cleApi: [] }] : []), { session: [] }],
    ...(parCle ? { "x-permission": op.acces } : {}),
    ...(parametres.length ? { parameters: parametres } : {}),
    ...(op.corps
      ? { requestBody: { required: true, content: { "application/json": { schema: versJson(op.corps), example: op.exemple } } } }
      : {}),
    responses,
  };
}

/** Schémas réutilisés : nommés une fois, référencés partout ailleurs. */
const PARTAGES: Array<[string, z.ZodTypeAny]> = [
  ["RoutingConfig", routingConfigSchema],
  ["SchemaFiche", vFiche.schemaFicheSchema],
  ...(["QRCode", "Utilisateur", "CleApi", "Fiche", "FicheModele", "ModeleQR", "EntreeJournal"] as const).map(
    (nom): [string, z.ZodTypeAny] => [nom, R[nom]],
  ),
];

function factoriser(noeud: unknown, partages: Map<string, string>, racine?: string): unknown {
  if (Array.isArray(noeud)) return noeud.map((n) => factoriser(n, partages));
  if (!noeud || typeof noeud !== "object") return noeud;
  const { nullable, ...reste } = noeud as Json;
  const nom = partages.get(JSON.stringify(reste));
  if (nom && nom !== racine) {
    const $ref = `#/components/schemas/${nom}`;
    return nullable ? { nullable: true, allOf: [{ $ref }] } : { $ref };
  }
  return Object.fromEntries(Object.entries(noeud).map(([cle, valeur]) => [cle, factoriser(valeur, partages)]));
}

export function construireDocument(): Json {
  const partages = new Map(PARTAGES.map(([nom, schema]) => [JSON.stringify(versJson(schema)), nom]));
  const schemas = { ...Object.fromEntries(PARTAGES), ...R } as Record<string, z.ZodTypeAny>;
  const paths: Record<string, Json> = {};
  for (const op of OPERATIONS) (paths[cheminPublic(op)] ??= {})[op.methode] = decrire(op);

  return {
    openapi: "3.0.3",
    info: {
      title: "API Free QR Code",
      version: "1.1.0",
      description:
        "Créez, modifiez et suivez vos QR codes depuis votre propre code. Authentifiez-vous avec une clé API, envoyée depuis votre serveur dans l'en-tête `X-API-Key`. Limite indicative : 100 requêtes par minute et par adresse IP.",
      license: { name: "MIT", url: "https://github.com/SnackeyesD/free-qr-code/blob/main/LICENSE" },
      contact: { name: "Free QR Code", url: "https://github.com/SnackeyesD/free-qr-code/issues" },
    },
    externalDocs: { description: "Guide de démarrage", url: "https://free-qr-code-saas.getcongo.com/docs/api" },
    servers: [{ url: "https://free-qr-api.messiasayi.workers.dev", description: "Production" }],
    tags: TAGS,
    paths: factoriser(paths, partages),
    components: {
      securitySchemes: {
        cleApi: {
          type: "apiKey", in: "header", name: "X-API-Key",
          description: "Clé créée depuis le tableau de bord. `Authorization: ApiKey <clé>` est aussi accepté.",
        },
        session: { type: "http", scheme: "bearer", bearerFormat: "JWT", description: "`accessToken` obtenu avec POST /auth/login." },
        cookieRefresh: { type: "apiKey", in: "cookie", name: "refreshToken" },
      },
      schemas: Object.fromEntries(
        Object.entries(schemas).map(([nom, schema]) => [nom, factoriser(versJson(schema), partages, nom)]),
      ),
    },
  };
}
