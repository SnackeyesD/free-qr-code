import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './contexts/AuthContext';
import { getSeoForPath } from './seo/metadata';
import { renderSeoHead } from './seo/renderHead';

/**
 * Rendu serveur utilisé uniquement au build pour générer le HTML statique des
 * pages publiques. Le navigateur hydrate ensuite la même arborescence.
 */
export function renderRoute(path: string): { html: string; head: string } {
  const seo = getSeoForPath(path);
  const html = renderToString(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  );
  return { html, head: renderSeoHead(seo) };
}
