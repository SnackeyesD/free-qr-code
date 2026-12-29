import { useLocation } from 'react-router-dom';

export type Langue = 'fr' | 'en';

/** Textes d'une page : le type impose que les deux langues aient la même forme. */
export type Textes<T> = Record<Langue, T>;

/** Seules ces pages existent en anglais ; le reste de l'application est en français. */
const PAGES_TRADUITES = ['/', '/features', '/pricing', '/docs/api', '/legal/privacy', '/legal/terms'];

export function langueDuChemin(pathname: string): Langue {
  return /^\/en(\/|$)/.test(pathname) ? 'en' : 'fr';
}

/** Adresse d'une page dans une langue : `/pricing#x` devient `/en/pricing#x`. */
export function cheminTraduit(chemin: string, langue: Langue): string {
  const [page] = chemin.split('#');
  if (langue === 'fr' || !PAGES_TRADUITES.includes(page)) return chemin;
  return page === '/' ? chemin.replace('/', '/en') : `/en${chemin}`;
}

/** Adresses française et anglaise d'une même page, ou `null` si elle n'est pas traduite. */
export function equivalents(pathname: string): Record<Langue, string> | null {
  const page = pathname.replace(/^\/en(?=\/|$)/, '').replace(/\/+$/, '') || '/';
  if (!PAGES_TRADUITES.includes(page)) return null;
  return { fr: page, en: cheminTraduit(page, 'en') };
}

export function useLangue(): { langue: Langue; vers: (chemin: string) => string } {
  const langue = langueDuChemin(useLocation().pathname);
  return { langue, vers: (chemin) => cheminTraduit(chemin, langue) };
}
