import type { Langue, Textes } from './langue';

interface DocsApi {
  fichier: string;
  /** Texte d'aide affiché seulement quand les noms de champs ne sont pas dans la langue de la page. */
  glossaire?: { titre: string; texte: string; mots: [string, string][] };
  copier: string;
  copie: string;
  requis: string;
  acces: string;
  sansCompte: string;
  parametres: string;
  corps: string;
  reponses: string;
  champs: string;
  champsListe: string;
  hero: { eyebrow: string; titre: string; intro: string; cta: string; lien: string };
  etapesTitre: string;
  terminal: string;
  requete: string;
  etapes: (api: string) => { titre: string; texte: string; code: string }[];
  cles: { titre: string; avant: string; apres: string; sessionAvant: string; sessionMilieu: string; connexion: string; sessionApres: string };
  permissions: [string, string][];
  erreurs: { titre: string; avant: string; apres: string; limite: string };
  statuts: [string, string][];
  sections: string;
  question: string;
  ticket: string;
  ou: string;
  fonctionnalites: string;
}

const etapesCode = (api: string, cle: string, contenu: string) => [
  `export ${cle}="${cle === 'API_KEY' ? 'your-key' : 'votre-cle'}"`,
  `curl -X POST "${api}/v1/qrcodes" \\
  -H "X-API-Key: $${cle}" \\
  -H "Content-Type: application/json" \\
  -d '{"type":"dynamique","contenu":"${contenu}"}'`,
  `curl "${api}/v1/qrcodes/42/download?format=svg" \\
  -H "X-API-Key: $${cle}" \\
  -o qr.svg`,
];

export const DOCS_API: Textes<DocsApi> = {
  fr: {
    fichier: '/openapi.json',
    copier: 'Copier',
    copie: 'Copié',
    requis: 'requis',
    acces: 'Accès :',
    sansCompte: 'sans compte',
    parametres: 'Paramètres',
    corps: 'Corps JSON',
    reponses: 'Réponses',
    champs: 'Champs renvoyés',
    champsListe: 'Champs de chaque élément renvoyé',
    hero: {
      eyebrow: 'Documentation de l’API',
      titre: 'Vos QR codes, pilotés depuis votre code.',
      intro: 'Créez, modifiez et suivez vos QR codes avec de simples requêtes HTTP et une clé API gratuite.',
      cta: 'Créer une clé API',
      lien: 'Fichier OpenAPI',
    },
    etapesTitre: 'Votre premier QR code en trois étapes',
    terminal: 'Terminal',
    requete: 'Requête',
    etapes: (api) => {
      const code = etapesCode(api, 'CLE_API', 'https://example.com/menu');
      return [
        {
          titre: 'Créez une clé',
          texte: 'Dans votre tableau de bord, section Clés API. Cochez les permissions utiles et copiez la clé : elle ne s’affiche qu’une fois.',
          code: code[0],
        },
        {
          titre: 'Créez un QR code',
          texte: 'Avec le type « dynamique », la destination reste modifiable après impression. Notez l’id renvoyé.',
          code: code[1],
        },
        { titre: 'Téléchargez l’image', texte: 'En PNG, SVG ou PDF. Remplacez 42 par l’id de votre QR code.', code: code[2] },
      ];
    },
    cles: {
      titre: 'Clés et permissions',
      avant: 'Envoyez la clé dans l’en-tête',
      apres: ', toujours depuis votre serveur : dans une page web, n’importe qui pourrait la lire, et le navigateur bloque la requête.',
      sessionAvant: 'Les clés API et le compte demandent une session : le jeton',
      sessionMilieu: 'renvoyé par la',
      connexion: 'connexion',
      sessionApres: ', valable peu de temps.',
    },
    permissions: [
      ['qrcodes:read', 'Lister, lire et télécharger les QR codes, lire et simuler le routage, consulter la galerie de modèles'],
      ['qrcodes:create', 'Créer des QR codes, un par un ou en lot'],
      ['qrcodes:update', 'Modifier les QR codes et leur routage'],
      ['qrcodes:delete', 'Supprimer des QR codes'],
      ['stats:read', 'Lire les statistiques de scans'],
      ['fiches:read', 'Lister et lire les fiches et leurs modèles'],
      ['fiches:create', 'Créer des fiches et des modèles de fiche'],
      ['fiches:update', 'Modifier les fiches et leurs modèles'],
      ['fiches:delete', 'Supprimer les fiches et leurs modèles'],
    ],
    erreurs: {
      titre: 'Erreurs et limites',
      avant: 'Chaque erreur est un objet JSON avec un message et un',
      apres: 'à nous transmettre en cas de problème.',
      limite: 'Comptez environ 100 requêtes par minute et par adresse IP.',
    },
    statuts: [
      ['400', 'Requête invalide. Le détail par champ se trouve dans error.issues.'],
      ['401', 'Clé ou session absente, invalide ou expirée.'],
      ['403', 'La clé n’a pas la permission requise.'],
      ['404', 'Ressource introuvable, ou appartenant à un autre compte.'],
      ['429', 'Trop de requêtes. Attendez une minute avant de réessayer.'],
    ],
    sections: 'Sections de la référence',
    question: 'Une question sur l’API ?',
    ticket: 'Ouvrez un ticket sur GitHub',
    ou: 'ou découvrez d’abord les',
    fonctionnalites: 'fonctionnalités',
  },
  en: {
    fichier: '/openapi.en.json',
    glossaire: {
      titre: 'Field names are in French',
      texte: 'The API was built in French, and its field names stay that way. These are the ones you’ll meet most often:',
      mots: [
        ['contenu', 'content or destination'],
        ['nom', 'name'],
        ['type: "statique" / "dynamique"', 'static / dynamic'],
        ['typeContenu', 'content type'],
        ['aliasCourt', 'short alias'],
        ['dateExpiration', 'expiry date'],
        ['estActif', 'is active'],
        ['couleur', 'color'],
        ['fiche', 'hosted page'],
        ['cle', 'key'],
      ],
    },
    copier: 'Copy',
    copie: 'Copied',
    requis: 'required',
    acces: 'Access:',
    sansCompte: 'no account',
    parametres: 'Parameters',
    corps: 'JSON body',
    reponses: 'Responses',
    champs: 'Returned fields',
    champsListe: 'Fields of each returned item',
    hero: {
      eyebrow: 'API documentation',
      titre: 'Your QR codes, run from your code.',
      intro: 'Create, edit and track QR codes with plain HTTP requests and a free API key.',
      cta: 'Create an API key',
      lien: 'OpenAPI file',
    },
    etapesTitre: 'Your first QR code in three steps',
    terminal: 'Terminal',
    requete: 'Request',
    etapes: (api) => {
      const code = etapesCode(api, 'API_KEY', 'https://example.com/menu');
      return [
        {
          titre: 'Create a key',
          texte: 'In your dashboard, under “Clés API”. Tick the permissions you need and copy the key: it is shown only once.',
          code: code[0],
        },
        {
          titre: 'Create a QR code',
          texte: 'With the type “dynamique” (dynamic), the destination stays editable after printing. Note the id in the response.',
          code: code[1],
        },
        { titre: 'Download the image', texte: 'As PNG, SVG or PDF. Replace 42 with the id of your QR code.', code: code[2] },
      ];
    },
    cles: {
      titre: 'Keys and permissions',
      avant: 'Send the key in the',
      apres: ' header, always from your server: on a web page anyone could read it, and the browser blocks the request.',
      sessionAvant: 'Managing API keys and your account requires a session: the',
      sessionMilieu: 'token returned by',
      connexion: 'login',
      sessionApres: ', valid for a short time.',
    },
    permissions: [
      ['qrcodes:read', 'List, read and download QR codes, read and simulate routing, browse the template gallery'],
      ['qrcodes:create', 'Create QR codes, one at a time or in bulk'],
      ['qrcodes:update', 'Update QR codes and their routing'],
      ['qrcodes:delete', 'Delete QR codes'],
      ['stats:read', 'Read scan statistics'],
      ['fiches:read', 'List and read hosted pages and their templates'],
      ['fiches:create', 'Create hosted pages and page templates'],
      ['fiches:update', 'Update hosted pages and their templates'],
      ['fiches:delete', 'Delete hosted pages and their templates'],
    ],
    erreurs: {
      titre: 'Errors and limits',
      avant: 'Every error is a JSON object with a message (some are in French) and a',
      apres: 'to send us if something goes wrong.',
      limite: 'Expect about 100 requests per minute per IP address.',
    },
    statuts: [
      ['400', 'Invalid request. Details for each field are in error.issues.'],
      ['401', 'Key or session missing, invalid or expired.'],
      ['403', 'The key lacks the required permission.'],
      ['404', 'Not found, or owned by another account.'],
      ['429', 'Too many requests. Wait a minute before trying again.'],
    ],
    sections: 'Reference sections',
    question: 'A question about the API?',
    ticket: 'Open an issue on GitHub',
    ou: 'or start with the',
    fonctionnalites: 'features',
  },
};

/** Mots utilisés pour décrire les types et contraintes des champs. */
export const MOTS_SCHEMA: Record<Langue, {
  types: Record<string, string>;
  libre: string;
  ou: string;
  liste: (de: string) => string;
  valeurs: string;
  couleur: string;
  date: string;
  de: (min: number, max: number) => string;
  min: (n: number) => string;
  caracteresMin: (n: number) => string;
  caracteresMax: (n: number) => string;
  elementsMax: (n: number) => string;
  defaut: (v: string) => string;
}> = {
  fr: {
    types: { string: 'texte', integer: 'entier', number: 'nombre', boolean: 'booléen', object: 'objet' },
    libre: 'libre',
    ou: 'ou',
    liste: (de) => `liste de ${de}`,
    valeurs: 'valeurs',
    couleur: 'couleur #RRVVBB',
    date: 'AAAA-MM-JJ',
    de: (min, max) => `de ${min} à ${max}`,
    min: (n) => `${n} au minimum`,
    caracteresMin: (n) => `${n} caractères au minimum`,
    caracteresMax: (n) => `${n} caractères au maximum`,
    elementsMax: (n) => `${n} éléments au maximum`,
    defaut: (v) => `par défaut : ${v}`,
  },
  en: {
    types: { string: 'string', integer: 'integer', number: 'number', boolean: 'boolean', object: 'object' },
    libre: 'any',
    ou: 'or',
    liste: (de) => `array of ${de}`,
    valeurs: 'values',
    couleur: '#RRGGBB color',
    date: 'YYYY-MM-DD',
    de: (min, max) => `${min} to ${max}`,
    min: (n) => `${n} minimum`,
    caracteresMin: (n) => `at least ${n} characters`,
    caracteresMax: (n) => `up to ${n} characters`,
    elementsMax: (n) => `up to ${n} items`,
    defaut: (v) => `default: ${v}`,
  },
};
