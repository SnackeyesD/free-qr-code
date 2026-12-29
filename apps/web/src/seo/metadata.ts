import { equivalents, langueDuChemin, type Langue } from '@/i18n/langue';

export const SITE_URL = 'https://free-qr-code-saas.getcongo.com';
export const SITE_NAME = 'Free QR Code';
export const GITHUB_URL = 'https://github.com/SnackeyesD/free-qr-code';
export const GITHUB_NEW_ISSUE_URL = `${GITHUB_URL}/issues/new`;
export const OG_IMAGE_URL: Record<Langue, string> = {
  fr: `${SITE_URL}/og-image.png`,
  en: `${SITE_URL}/og-image-en.png`,
};

export interface SeoMetadata {
  title: string;
  description: string;
  /** URL absolue canonique ; null pour les pages non indexables. */
  canonical: string | null;
  robots: string;
  langue: Langue;
  /** Adresses absolues de la même page par langue, pour les balises hreflang. */
  alternatives?: Record<Langue, string>;
  jsonLd?: Record<string, unknown>;
}

const INDEX_ROBOTS = 'index,follow';
const NOINDEX_ROBOTS = 'noindex,nofollow';

export const HOME_DESCRIPTION =
  'Créez un QR code gratuitement, personnalisez son design et modifiez sa destination sans réimprimer. Suivez chaque scan en temps réel.';

const HOME_DESCRIPTION_EN =
  'Create a free QR code, style it, and change its destination without reprinting. Track every scan. No credit card, open source.';

const HOME_JSON_LD: Record<string, unknown> = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: SITE_NAME,
      inLanguage: 'fr-FR',
    },
    {
      '@type': 'SoftwareApplication',
      '@id': `${SITE_URL}/#application`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Web',
      inLanguage: 'fr-FR',
      isAccessibleForFree: true,
      description: HOME_DESCRIPTION,
    },
  ],
};

const HOME_JSON_LD_EN: Record<string, unknown> = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  '@id': `${SITE_URL}/en#application`,
  name: SITE_NAME,
  url: `${SITE_URL}/en`,
  applicationCategory: 'UtilitiesApplication',
  operatingSystem: 'Web',
  inLanguage: 'en',
  isAccessibleForFree: true,
  description: HOME_DESCRIPTION_EN,
};

const absolue = (path: string) => (path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`);

function publicPage(
  path: string,
  title: string,
  description: string,
  jsonLd?: Record<string, unknown>,
): SeoMetadata {
  const adresses = equivalents(path);
  return {
    title,
    description,
    canonical: absolue(path),
    robots: INDEX_ROBOTS,
    langue: langueDuChemin(path),
    alternatives: adresses ? { fr: absolue(adresses.fr), en: absolue(adresses.en) } : undefined,
    jsonLd,
  };
}

const PUBLIC_PAGES: Record<string, SeoMetadata> = {
  '/': publicPage(
    '/',
    'Générateur de QR code gratuit — QR dynamiques | Free QR Code',
    HOME_DESCRIPTION,
    HOME_JSON_LD,
  ),
  '/features': publicPage(
    '/features',
    'Fonctionnalités QR code dynamique et statique | Free QR Code',
    '9 formats de contenu, personnalisation, exports PNG, SVG et PDF, fiches publiques, statistiques de scans et API : découvrez Free QR Code.',
  ),
  '/pricing': publicPage(
    '/pricing',
    'Tarifs : gratuit pour le grand public, entretien | Free QR Code',
    'Free QR Code est gratuit pour le grand public, sans carte bancaire. Les entreprises bénéficient d’un entretien dédié pour leurs besoins.',
  ),
  '/docs/api': publicPage(
    '/docs/api',
    'API QR code : documentation et exemples | Free QR Code',
    'Créez et modifiez des QR codes dynamiques depuis votre code : démarrage en trois étapes, clés à permissions, exemples curl et fichier OpenAPI.',
  ),
  '/legal/privacy': publicPage(
    '/legal/privacy',
    'Politique de confidentialité | Free QR Code',
    'Comment Free QR Code collecte, utilise et protège vos données : compte, QR codes, statistiques anonymisées et droits RGPD.',
  ),
  '/legal/terms': publicPage(
    '/legal/terms',
    'Conditions d’utilisation | Free QR Code',
    'Conditions d’utilisation de Free QR Code : service gratuit, compte utilisateur, usages acceptables, responsabilité et droit applicable.',
  ),
  '/en': publicPage(
    '/en',
    'Free QR Code Generator: Edit After Printing | Free QR Code',
    HOME_DESCRIPTION_EN,
    HOME_JSON_LD_EN,
  ),
  '/en/features': publicPage(
    '/en/features',
    'Dynamic and Static QR Code Features | Free QR Code',
    '9 content types, custom design, PNG, SVG and PDF exports, hosted pages, scan statistics and an API: see what Free QR Code can do.',
  ),
  '/en/pricing': publicPage(
    '/en/pricing',
    'Pricing: Free Dynamic QR Codes | Free QR Code',
    'Free QR Code is free for individuals, with no credit card: dynamic QR codes, statistics and API included. Businesses can talk to us.',
  ),
  '/en/docs/api': publicPage(
    '/en/docs/api',
    'QR Code API: Documentation and Examples | Free QR Code',
    'Create and edit dynamic QR codes from your own code: three-step quick start, scoped API keys, curl examples and an OpenAPI file.',
  ),
  '/en/legal/privacy': publicPage(
    '/en/legal/privacy',
    'Privacy Policy | Free QR Code',
    'How Free QR Code collects, uses and protects your data: account, QR codes, anonymized statistics and GDPR rights.',
  ),
  '/en/legal/terms': publicPage(
    '/en/legal/terms',
    'Terms of Use | Free QR Code',
    'Terms of use for Free QR Code: free service, user account, acceptable use, liability and governing law.',
  ),
};

const NOT_FOUND: SeoMetadata = {
  title: 'Page introuvable | Free QR Code',
  description:
    'La page demandée n’existe pas ou a été déplacée. Retrouvez le générateur de QR codes gratuits sur la page d’accueil.',
  canonical: null,
  robots: 'noindex,follow',
  langue: 'fr',
};

const NOT_FOUND_EN: SeoMetadata = {
  title: 'Page not found | Free QR Code',
  description: 'This page doesn’t exist or has moved. Find the free QR code generator on the home page.',
  canonical: null,
  robots: 'noindex,follow',
  langue: 'en',
};

const PRIVATE_PAGES: Array<{ prefix: string; title: string; description: string }> = [
  {
    prefix: '/dashboard',
    title: 'Tableau de bord | Free QR Code',
    description: 'Espace privé de gestion de vos QR codes et fiches.',
  },
  {
    prefix: '/admin',
    title: 'Administration | Free QR Code',
    description: 'Espace d’administration de Free QR Code.',
  },
  {
    prefix: '/login',
    title: 'Connexion | Free QR Code',
    description: 'Connectez-vous à votre compte Free QR Code.',
  },
  {
    prefix: '/register',
    title: 'Inscription | Free QR Code',
    description: 'Créez votre compte Free QR Code.',
  },
  {
    prefix: '/forgot-password',
    title: 'Mot de passe oublié | Free QR Code',
    description: 'Réinitialisez le mot de passe de votre compte Free QR Code.',
  },
  {
    prefix: '/reset-password',
    title: 'Réinitialiser le mot de passe | Free QR Code',
    description: 'Définissez un nouveau mot de passe pour votre compte Free QR Code.',
  },
  {
    prefix: '/verify-email',
    title: 'Vérification de l’e-mail | Free QR Code',
    description: 'Vérifiez votre adresse e-mail pour activer votre compte.',
  },
  {
    prefix: '/d/',
    title: 'Fiche partagée | Free QR Code',
    description: 'Fiche publique partagée via Free QR Code.',
  },
];

/** Normalise un chemin pour la recherche de metadata (sans slash final). */
export function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  const clean = pathname.replace(/\/+$/, '');
  return clean.startsWith('/') ? clean : `/${clean}`;
}

export function getSeoForPath(pathname: string): SeoMetadata {
  const path = normalizePath(pathname);

  const publicMeta = PUBLIC_PAGES[path];
  if (publicMeta) return publicMeta;

  if (path === '/404') return NOT_FOUND;

  const privateMeta = PRIVATE_PAGES.find(
    (page) => path === page.prefix || path.startsWith(`${page.prefix}/`),
  );
  if (privateMeta) {
    return {
      title: privateMeta.title,
      description: privateMeta.description,
      canonical: null,
      robots: NOINDEX_ROBOTS,
      langue: 'fr',
    };
  }

  if (path === '/401' || path === '/403' || path === '/500') {
    return {
      title: `${path.slice(1)} | Free QR Code`,
      description: 'Page d’erreur de Free QR Code.',
      canonical: null,
      robots: NOINDEX_ROBOTS,
      langue: 'fr',
    };
  }

  return langueDuChemin(path) === 'en' ? NOT_FOUND_EN : NOT_FOUND;
}

export function isIndexablePublicPath(pathname: string): boolean {
  return Boolean(PUBLIC_PAGES[normalizePath(pathname)]);
}
