import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getSeoForPath } from './metadata';
import { applySeo } from './applySeo';

/** Synchronise title, description, canonical, OG/Twitter et JSON-LD à chaque route. */
export function SeoManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    applySeo(getSeoForPath(pathname));
  }, [pathname]);

  return null;
}
