import { OG_IMAGE_URL, SITE_NAME, type SeoMetadata } from './metadata';

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeJsonScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

function metaByName(name: string, content: string): string {
  return `<meta name="${escapeAttr(name)}" content="${escapeAttr(content)}" data-seo />`;
}

function metaByProperty(property: string, content: string): string {
  return `<meta property="${escapeAttr(property)}" content="${escapeAttr(content)}" data-seo />`;
}

/**
 * Génère les balises head SEO d'une route. Utilisé au prérendu (HTML statique)
 * et côté client pour garder les mêmes balises après navigation SPA.
 */
export function renderSeoHead(
  seo: SeoMetadata,
  options: { includeTitle?: boolean } = {},
): string {
  const { includeTitle = true } = options;
  const tags: string[] = [];

  if (includeTitle) {
    tags.push(`<title>${escapeAttr(seo.title)}</title>`);
  }

  tags.push(metaByName('description', seo.description));
  tags.push(metaByName('robots', seo.robots));

  if (seo.canonical) {
    tags.push(`<link rel="canonical" href="${escapeAttr(seo.canonical)}" data-seo />`);
    if (seo.alternatives) {
      // x-default : version proposée aux visiteurs d'une autre langue.
      const { fr, en } = seo.alternatives;
      for (const [code, url] of [['fr', fr], ['en', en], ['x-default', en]]) {
        tags.push(`<link rel="alternate" hreflang="${code}" href="${escapeAttr(url)}" data-seo />`);
      }
    }
    tags.push(metaByProperty('og:type', 'website'));
    tags.push(metaByProperty('og:site_name', SITE_NAME));
    tags.push(metaByProperty('og:locale', seo.langue === 'en' ? 'en_US' : 'fr_FR'));
    tags.push(metaByProperty('og:title', seo.title));
    tags.push(metaByProperty('og:description', seo.description));
    tags.push(metaByProperty('og:url', seo.canonical));
    tags.push(metaByProperty('og:image', OG_IMAGE_URL[seo.langue]));
    tags.push(metaByProperty('og:image:width', '1200'));
    tags.push(metaByProperty('og:image:height', '630'));
    tags.push(metaByProperty('og:image:alt', seo.langue === 'en' ? `${SITE_NAME}: free QR code generator` : `${SITE_NAME} — générateur de QR codes gratuits`));
    tags.push(metaByName('twitter:card', 'summary_large_image'));
    tags.push(metaByName('twitter:title', seo.title));
    tags.push(metaByName('twitter:description', seo.description));
    tags.push(metaByName('twitter:image', OG_IMAGE_URL[seo.langue]));
  }

  if (seo.jsonLd) {
    tags.push(
      `<script type="application/ld+json" data-seo>${escapeJsonScript(seo.jsonLd)}</script>`,
    );
  }

  return tags.join('\n    ');
}
