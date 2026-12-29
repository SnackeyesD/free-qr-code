type Json = Record<string, unknown>;

/**
 * Version anglaise du contrat. Le français de `document.ts` et `reponses.ts`
 * reste la source ; un test échoue dès qu'un texte n'a pas sa traduction ici.
 * Les noms de champs (`contenu`, `nom`…) font partie de l'API : jamais traduits.
 */
export const TRADUCTIONS: Record<string, string> = {
  // --- Présentation
  "API Free QR Code": "Free QR Code API",
  "Créez, modifiez et suivez vos QR codes depuis votre propre code. Authentifiez-vous avec une clé API, envoyée depuis votre serveur dans l'en-tête `X-API-Key`. Limite indicative : 100 requêtes par minute et par adresse IP.":
    "Create, edit and track your QR codes from your own code. Authenticate with an API key, sent from your server in the `X-API-Key` header. Indicative limit: 100 requests per minute per IP address. Field names are in French; the getting started guide has a glossary.",
  "Guide de démarrage": "Getting started guide",
  Production: "Production",
  // --- Rubriques
  "QR codes": "QR codes",
  Statistiques: "Statistics",
  Routage: "Routing",
  Public: "Public",
  Fiches: "Public pages",
  "Modèles de QR": "QR templates",
  "Clés API": "API keys",
  Compte: "Account",
  Authentification: "Authentication",
  "Créer, lister, modifier et télécharger vos QR codes.": "Create, list, edit and download your QR codes.",
  "Suivre les scans d'un QR code.": "Track the scans of a QR code.",
  "Envoyer un même QR dynamique vers des destinations différentes selon l'heure, le pays, la langue ou l'appareil.":
    "Send one dynamic QR code to different destinations depending on time, country, language or device.",
  "Adresses ouvertes, sans authentification.": "Open addresses, no authentication.",
  "Pages publiques (cartes de visite, documents) à relier à un QR code.":
    "Hosted pages (business cards, documents) you can link to a QR code. Called `fiches` in the API.",
  "Galerie de styles prêts à l'emploi.": "Gallery of ready-made styles.",
  "Gérer vos clés. Session requise : une clé ne peut pas en créer une autre.":
    "Manage your keys. Requires a session: a key cannot create another key.",
  "Profil, sessions, journal et tableau de bord. Session requise.": "Profile, sessions, log and dashboard. Requires a session.",
  "Ouvrir et renouveler une session.": "Open and renew a session.",
  // --- Réponses communes
  Succès: "Success",
  Créé: "Created",
  "Requête invalide": "Invalid request",
  "Clé API ou session absente, invalide ou expirée": "API key or session missing, invalid or expired",
  "La clé API n'a pas la permission requise": "The API key lacks the required permission",
  "Trop de requêtes": "Too many requests",
  "Identifiant invalide": "Invalid identifier",
  "Supprimé, sans contenu": "Deleted, no content",
  "Session absente ou expirée": "Session missing or expired",
  // --- QR codes
  "Lister vos QR codes": "List your QR codes",
  "Du plus récent au plus ancien.": "Newest first.",
  "Créer un QR code": "Create a QR code",
  "Statique par défaut. Avec `type: \"dynamique\"`, le QR encode une adresse courte et sa destination reste modifiable après impression. Fournissez `contenu` ou `idFiche`, pas les deux ; avec `idFiche`, le QR est toujours dynamique. `dateExpiration` ne concerne que les QR dynamiques : passé cette date, le scan répond 410. `aliasCourt` choisit l'adresse imprimée ; il est définitif, et la requête répond 409 s'il est déjà pris.":
    "Static by default. With `type: \"dynamique\"`, the QR code encodes a short address and its destination stays editable after printing. Provide `contenu` or `idFiche`, not both; with `idFiche`, the QR code is always dynamic. `dateExpiration` applies to dynamic QR codes only: after that date, a scan returns 410. `aliasCourt` sets the printed address; it is permanent, and the request returns 409 if it is already taken.",
  "Fiche introuvable": "Page not found",
  "La fiche est archivée": "The page is archived",
  "La fiche est archivée, ou l'alias est déjà pris": "The page is archived, or the alias is already taken",
  "Créer des QR codes en lot": "Create QR codes in bulk",
  "De 1 à 100 QR codes, renvoyés dans l'ordre d'envoi. Tout est créé, ou rien : une seule entrée invalide annule le lot. Les images se récupèrent ensuite avec `/download`.":
    "From 1 to 100 QR codes, returned in the order you sent them. All or nothing: a single invalid entry cancels the batch. Fetch the images afterwards with `/download`.",
  "Lire un QR code": "Get a QR code",
  "Identifiant numérique du QR code": "Numeric ID of the QR code",
  "QR code introuvable, ou appartenant à un autre compte": "QR code not found, or owned by another account",
  "Modifier un QR code": "Update a QR code",
  "Sur un QR dynamique, la nouvelle destination s'applique dès le prochain scan, sans réimprimer. Un QR statique déjà imprimé garde le contenu qu'il encode. `idFiche: null` délie la fiche ; `nom: null` et `dateExpiration: null` effacent ces valeurs.":
    "On a dynamic QR code, the new destination applies from the next scan, with no reprint. A static QR code that is already printed keeps the content it encodes. `idFiche: null` unlinks the page; `nom: null` and `dateExpiration: null` clear those values.",
  "QR code ou fiche introuvable": "QR code or page not found",
  "Supprimer un QR code": "Delete a QR code",
  "Définitif : les QR dynamiques déjà imprimés cessent de fonctionner. Pour une coupure temporaire, modifiez `estActif`.":
    "Permanent: dynamic QR codes already in print stop working. To pause one instead, change `estActif`.",
  "Télécharger l'image": "Download the image",
  // --- Statistiques
  "Statistiques de scans": "Scan statistics",
  "Dates au format AAAA-MM-JJ, bornes incluses, en UTC. Sans dates : tout l'historique.":
    "Dates as YYYY-MM-DD, inclusive, in UTC. Without dates: the full history.",
  "Permission manquante, ou QR code d'un autre compte": "Missing permission, or QR code owned by another account",
  "QR code introuvable": "QR code not found",
  // --- Routage
  "Lire le routage": "Get the routing",
  "Enregistrer le routage": "Save the routing",
  "Remplace toute la configuration. Les règles sont évaluées par `priorite` croissante, la première qui correspond gagne ; sinon `defaut` est servi. QR dynamiques uniquement. Un routage actif exige au moins deux variantes.":
    "Replaces the whole configuration. Rules are evaluated by ascending `priorite` and the first match wins; otherwise `defaut` is served. Dynamic QR codes only. Active routing needs at least two variants.",
  "Routage réservé au plan Pro (limite non active aujourd'hui)": "Routing reserved for the Pro plan (not enforced today)",
  "Supprimer le routage": "Delete the routing",
  "Le QR code retrouve sa destination habituelle.": "The QR code goes back to its usual destination.",
  "Simuler un scan": "Simulate a scan",
  "Indique la destination servie et pourquoi, sans compter de scan. `config` permet de tester une configuration non enregistrée.":
    "Tells you which destination is served and why, without counting a scan. Use `config` to test an unsaved configuration.",
  "La configuration ne permet pas de choisir une destination": "The configuration cannot resolve to a destination",
  "Scans par variante": "Scans per variant",
  "Exporter les scans par variante": "Export scans per variant",
  // --- Public
  "Aperçu SVG d'un QR code": "SVG preview of a QR code",
  "Génère une image sans rien enregistrer. Pensez à encoder `content` dans l'URL.":
    "Generates an image without saving anything. Remember to URL-encode `content`.",
  "Ouvrir un QR dynamique": "Open a dynamic QR code",
  "L'adresse encodée dans l'image, appelée à chaque scan. Redirige vers la destination, ou renvoie directement le contenu (vCard, texte, Wi-Fi…). Chaque appel compte comme un scan.":
    "The address encoded in the image, called on every scan. Redirects to the destination, or returns the content directly (vCard, text, Wi-Fi…). Every call counts as a scan.",
  "Alias court du QR code": "Short alias of the QR code",
  "Redirection vers la destination, ou vers la page de consentement si le QR compte les visites par appareil":
    "Redirect to the destination, or to the consent page if the QR code counts visits per device",
  "QR code inconnu ou désactivé": "Unknown or disabled QR code",
  "QR code expiré": "Expired QR code",
  "Lire une fiche publique": "Read a public page",
  "UUID de la fiche": "UUID of the page",
  "Fiche archivée": "Archived page",
  "Télécharger la vCard": "Download the vCard",
  "Réservé aux fiches de nature `carte`.": "Only for pages of type `carte` (business card).",
  "Fiche introuvable, ou qui n'est pas une carte de visite": "Page not found, or not a business card",
  "État du service": "Service status",
  "Répond `{\"status\":\"ok\"}`.": "Returns `{\"status\":\"ok\"}`.",
  // --- Fiches
  "Lister vos fiches": "List your pages",
  "Créer une fiche": "Create a page",
  "Fournissez `idModele` ou `schema`. Les clés de `valeurs` correspondent aux `cle` des champs. 16 Ko au maximum.":
    "Provide `idModele` or `schema`. The keys of `valeurs` match the `cle` of each field. 16 KB maximum.",
  "Modèle de fiche introuvable": "Page template not found",
  "Lire une fiche": "Get a page",
  "Modifier une fiche": "Update a page",
  "`estActive: false` archive la fiche : sa page publique répond alors 410.":
    "`estActive: false` archives the page: its public address then returns 410.",
  "Supprimer une fiche": "Delete a page",
  "La fiche est encore liée à un QR code": "The page is still linked to a QR code",
  "Lister les modèles de fiche": "List page templates",
  "Créer un modèle de fiche": "Create a page template",
  "Lire un modèle de fiche": "Get a page template",
  "UUID du modèle": "UUID of the template",
  "Modifier un modèle de fiche": "Update a page template",
  "Supprimer un modèle de fiche": "Delete a page template",
  // --- Modèles de QR
  "Lister la galerie": "List the gallery",
  "200 modèles au maximum.": "200 templates maximum.",
  "Lire un modèle": "Get a template",
  "Identifiant public du modèle": "Public ID of the template",
  "Modèle introuvable": "Template not found",
  // --- Clés API
  "Lister vos clés": "List your keys",
  "Créer une clé": "Create a key",
  "La clé complète (`cle`) n'est renvoyée qu'ici. Sans `permissions`, la clé ne donne accès à rien.":
    "The full key (`cle`) is only returned here. Without `permissions`, the key gives access to nothing.",
  "Lire une clé": "Get a key",
  "UUID de la clé": "UUID of the key",
  "Clé introuvable": "Key not found",
  "Révoquer une clé": "Revoke a key",
  "Effet immédiat et définitif.": "Immediate and permanent.",
  // --- Compte
  "Lire votre profil": "Get your profile",
  "Modifier votre profil": "Update your profile",
  "Pour changer de mot de passe, envoyez `motDePasseActuel` et `nouveauMotDePasse` ensemble.":
    "To change your password, send `motDePasseActuel` and `nouveauMotDePasse` together.",
  "Session absente ou expirée, ou mot de passe actuel incorrect": "Session missing or expired, or wrong current password",
  "Lister vos sessions": "List your sessions",
  "Les 50 plus récentes.": "The 50 most recent.",
  "Fermer les autres sessions": "Close other sessions",
  "La session en cours reste ouverte.": "The current session stays open.",
  "Fermer une session": "Close a session",
  "Identifiant numérique de la session": "Numeric ID of the session",
  "Session introuvable": "Session not found",
  "Résumé du compte": "Account summary",
  "Lire le journal d'un QR code": "Read the log of a QR code",
  "50 entrées par défaut, 200 au maximum.": "50 entries by default, 200 maximum.",
  "QR code d'un autre compte": "QR code owned by another account",
  "Ajouter une entrée au journal": "Add a log entry",
  // --- Authentification
  "Créer un compte": "Create an account",
  "Ouvre une session et envoie un e-mail de vérification.": "Opens a session and sends a verification email.",
  "Adresse e-mail déjà utilisée": "Email address already in use",
  "Se connecter": "Log in",
  "Renvoie `accessToken`, à envoyer dans `Authorization: Bearer`, et pose un cookie `refreshToken`.":
    "Returns `accessToken`, to be sent as `Authorization: Bearer`, and sets a `refreshToken` cookie.",
  "Identifiants incorrects": "Wrong email or password",
  "Renouveler la session": "Renew the session",
  "Utilise le cookie `refreshToken`, remplacé à chaque appel.": "Uses the `refreshToken` cookie, replaced on every call.",
  "Se déconnecter": "Log out",
  "Vérifier l'adresse e-mail": "Verify the email address",
  "Corps invalide, ou jeton inconnu ou expiré": "Invalid body, or unknown or expired token",
  "Compte introuvable": "Account not found",
  "Demander un nouveau mot de passe": "Request a new password",
  "La réponse est la même que le compte existe ou non.": "The response is the same whether or not the account exists.",
  "Définir un nouveau mot de passe": "Set a new password",
  "Clé créée depuis le tableau de bord. `Authorization: ApiKey <clé>` est aussi accepté.":
    "Key created from the dashboard. `Authorization: ApiKey <key>` also works.",
  "`accessToken` obtenu avec POST /auth/login.": "`accessToken` returned by POST /auth/login.",
  // --- Champs
  "Identifiant numérique, sous forme de texte": "Numeric ID, as a string",
  "Nom interne, jamais visible au scan": "Internal name, never shown on scan",
  "Contenu encodé, ou destination actuelle d'un QR dynamique": "Encoded content, or current destination of a dynamic QR code",
  "QR dynamique uniquement : l'adresse imprimée est /q/{aliasCourt}": "Dynamic QR codes only: the printed address is /q/{aliasCourt}",
  "Date ISO 8601": "ISO 8601 date",
  "URL signée et temporaire, absente après une création en lot. Préférez /download":
    "Signed, temporary URL, absent after a bulk creation. Prefer /download",
  "UUID de la fiche liée": "UUID of the linked page",
  "Début de la clé, pour la reconnaître": "First characters of the key, to recognise it",
  "Augmente à chaque modification": "Increases with every change",
  "HTTP_<statut> ou INTERNAL_ERROR": "HTTP_<status> or INTERNAL_ERROR",
  "À communiquer si vous signalez un problème": "Include it when you report a problem",
  "Nombre de scans par pays": "Number of scans per country",
  "Nombre de scans par famille d'appareil": "Number of scans per device family",
  "null = illimité": "null = unlimited",
  "Destination qui serait servie": "Destination that would be served",
  "null si la variante par défaut est servie": "null if the default variant is served",
  "null = scans enregistrés sans routage": "null = scans recorded without routing",
  "Part du total, de 0 à 1": "Share of the total, from 0 to 1",
  "Expiration de accessToken, en secondes Unix": "Expiry of accessToken, in Unix seconds",
  "Clé complète, affichée une seule fois": "Full key, shown only once",
  "Nom du QR code, ou son contenu à défaut": "Name of the QR code, or its content if it has none",
};

/** Valeurs d'exemple visibles dans les commandes `curl`. */
const EXEMPLES: Record<string, string> = {
  "Menu terrasse": "Terrace menu",
  "https://example.com/menu-ete": "https://example.com/summer-menu",
  "Menu du midi": "Lunch menu",
  "https://example.com/midi": "https://example.com/lunch",
  "Carte de Grâce": "Grace's card",
  "Carte de Grâce (2027)": "Grace's card (2027)",
  Prénom: "First name",
  Nom: "Last name",
  Téléphone: "Phone",
  Grâce: "Grace",
  Exemple: "Example",
  "Grâce Exemple": "Grace Example",
  "Carte de visite": "Business card",
  "Carte équipe": "Team card",
  "Mon site": "My website",
  "un-mot-de-passe-long": "a-long-password",
  "jeton-recu-par-email": "token-received-by-email",
};

const CLES_TEXTE = new Set(["description", "summary", "title"]);

export function traduireDocument(document: Json): Json {
  const exemple = (v: unknown): unknown => {
    if (typeof v === "string") return EXEMPLES[v] ?? v;
    if (Array.isArray(v)) return v.map(exemple);
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, exemple(x)]));
    return v;
  };
  const texte = (v: string): string => {
    const anglais = TRADUCTIONS[v];
    if (anglais === undefined) throw new Error(`Traduction anglaise manquante dans anglais.ts : « ${v} »`);
    return anglais;
  };
  const parcourir = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(parcourir);
    if (!v || typeof v !== "object") return v;
    return Object.fromEntries(
      Object.entries(v).map(([k, x]) => {
        if (k === "example") return [k, exemple(x)];
        if (CLES_TEXTE.has(k) && typeof x === "string") return [k, texte(x)];
        if (k === "tags") return [k, (x as unknown[]).map((t) => (typeof t === "string" ? texte(t) : { ...(parcourir(t) as Json), name: texte((t as { name: string }).name) }))];
        return [k, parcourir(x)];
      }),
    );
  };
  const anglais = parcourir(document) as Json & { externalDocs: { url: string } };
  anglais.externalDocs.url = anglais.externalDocs.url.replace("/docs/api", "/en/docs/api");
  return anglais;
}
