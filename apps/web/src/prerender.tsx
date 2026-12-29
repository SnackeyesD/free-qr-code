import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './contexts/AuthContext';
import { langueDuChemin } from './i18n/langue';
import { getSeoForPath } from './seo/metadata';
import { renderSeoHead } from './seo/renderHead';

/** Pages chargées avec `lazy` : à résoudre avant le rendu synchrone. */
const DIFFEREES: Record<string, () => Promise<unknown>> = {
  '/docs/api': () => import('./pages/ApiDocsFr'),
  '/en/docs/api': () => import('./pages/ApiDocsEn'),
  '/en/legal/privacy': () => import('./pages/PrivacyPageEn'),
  '/en/legal/terms': () => import('./pages/TermsPageEn'),
};

/**
 * Rendu serveur utilisé uniquement au build pour générer le HTML statique des
 * pages publiques. Le navigateur hydrate ensuite la même arborescence.
 */
export async function renderRoute(path: string): Promise<{ html: string; head: string; langue: string }> {
  const seo = getSeoForPath(path);
  const page = (
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );
  if (DIFFEREES[path]) {
    // Le premier rendu déclenche l'import de `lazy`, le second a le contenu.
    renderToString(page);
    await DIFFEREES[path]();
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  const html = renderToString(page);
  return { html, head: renderSeoHead(seo), langue: langueDuChemin(path) };
}
