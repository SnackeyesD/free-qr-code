import type { SeoMetadata } from './metadata';
import { renderSeoHead } from './renderHead';

const MANAGED_SELECTORS = [
  '[data-seo]',
  'title',
  'meta[name="description"]',
  'meta[name="robots"]',
  'link[rel="canonical"]',
  'meta[property^="og:"]',
  'meta[name^="twitter:"]',
  'script[type="application/ld+json"]',
].join(', ');

/**
 * Applique les metadata d'une route après une navigation SPA. Les balises
 * prérendues portent `data-seo` : elles sont remplacées par le même jeu afin
 * d'éviter les doublons.
 */
export function applySeo(seo: SeoMetadata): void {
  document.head.querySelectorAll(MANAGED_SELECTORS).forEach((node) => node.remove());

  const template = document.createElement('template');
  template.innerHTML = renderSeoHead(seo, { includeTitle: false });

  const title = document.createElement('title');
  title.textContent = seo.title;
  document.head.append(title);
  document.head.append(template.content);

  document.title = seo.title;
  document.documentElement.lang = seo.langue;
}
