import { copyFile, readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

const ROUTES = [
  { path: '/', out: 'index.html' },
  { path: '/features', out: 'features.html' },
  { path: '/pricing', out: 'pricing.html' },
  { path: '/docs/api', out: 'docs-api.html', contient: 'id="creerQRCode"' },
  { path: '/legal/privacy', out: 'legal-privacy.html' },
  { path: '/legal/terms', out: 'legal-terms.html' },
  { path: '/en', out: 'en.html' },
  { path: '/en/features', out: 'en-features.html' },
  { path: '/en/pricing', out: 'en-pricing.html' },
  { path: '/en/docs/api', out: 'en-docs-api.html', contient: 'id="creerQRCode"' },
  { path: '/en/legal/privacy', out: 'en-legal-privacy.html', contient: 'Privacy policy' },
  { path: '/en/legal/terms', out: 'en-legal-terms.html', contient: 'Terms of use' },
  { path: '/__introuvable__', out: '404.html' },
];

function stripDefaultSeo(html) {
  return html
    .replace(/<title>[\s\S]*?<\/title>\s*/i, '')
    .replace(/<meta\b(?=[^>]*\bname=["']description["'])[^>]*>\s*/i, '')
    .replace(/<meta\b(?=[^>]*\bname=["']robots["'])[^>]*>\s*/i, '');
}

function injectHead(html, head) {
  if (!html.includes('</head>')) {
    throw new Error('Balise </head> introuvable dans le template Vite');
  }
  return html.replace('</head>', `    ${head}\n  </head>`);
}

const baseHtml = await readFile(path.join(dist, 'index.html'), 'utf8');
const cleanBase = stripDefaultSeo(baseHtml);

// Shell SPA pour les routes privées/dynamiques : pas de contenu prérendu,
// pas d'indexation.
const appHtml = injectHead(
  cleanBase,
  '<title>Free QR Code</title>\n    <meta name="description" content="Espace privé de Free QR Code." />\n    <meta name="robots" content="noindex, nofollow" />',
);
await writeFile(path.join(dist, 'app.html'), appHtml);

const vite = await createServer({
  root,
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
  // react-router-dom expose du CJS sous la condition "node" : on force les
  // conditions ESM/browser pour le rendu SSR du build.
  ssr: {
    noExternal: ['react-router-dom', 'react-router'],
    resolve: {
      conditions: ['import', 'module', 'browser', 'default'],
      mainFields: ['module', 'jsnext:main', 'jsnext'],
    },
  },
});

let rendered = 0;
try {
  const { renderRoute } = await vite.ssrLoadModule('/src/prerender.tsx');

  for (const route of ROUTES) {
    const { html: appMarkup, head, langue } = await renderRoute(route.path);
    if (route.contient && !appMarkup.includes(route.contient)) {
      throw new Error(`Prérendu incomplet : ${route.path}`);
    }
    if (!cleanBase.includes('<div id="root"></div>')) {
      throw new Error('Conteneur #root introuvable dans le template Vite');
    }
    if (!cleanBase.includes('<html lang="fr">')) {
      throw new Error('Balise <html lang="fr"> introuvable dans le template Vite');
    }
    const page = injectHead(cleanBase, head).replace('<html lang="fr">', `<html lang="${langue}">`).replace(
      '<div id="root"></div>',
      `<div id="root">${appMarkup}</div>`,
    );
    const outPath = path.join(dist, route.out);
    await mkdir(path.dirname(outPath), { recursive: true });
    await writeFile(outPath, page);
    rendered += 1;
  }
} finally {
  await vite.close();
}

// Contrats OpenAPI téléchargeables depuis le site.
for (const contrat of ['openapi.json', 'openapi.en.json']) {
  await copyFile(path.join(root, '../api', contrat), path.join(dist, contrat));
}

console.log(`Prérendu : ${rendered} pages publiques + 404 + app.html`);
