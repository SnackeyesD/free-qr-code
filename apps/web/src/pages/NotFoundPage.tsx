import { Link } from 'react-router-dom';
import { useLangue, type Textes } from '@/i18n/langue';

const TEXTES: Textes<Record<'titre' | 'texte' | 'accueil' | 'tableauDeBord', string>> = {
  fr: {
    titre: 'Page introuvable',
    texte: "La page que vous recherchez n'existe pas ou a été déplacée.",
    accueil: "Retour à l'accueil",
    tableauDeBord: 'Tableau de bord',
  },
  en: {
    titre: 'Page not found',
    texte: 'The page you’re looking for doesn’t exist or has moved.',
    accueil: 'Back to home',
    tableauDeBord: 'Dashboard',
  },
};

export default function NotFoundPage() {
  const { langue, vers } = useLangue();
  const t = TEXTES[langue];
  return (
    <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center px-4 text-center">
      <h1 className="font-display text-8xl font-semibold tracking-[-0.03em]">404</h1>
      <p className="mt-4 font-display text-2xl font-semibold">{t.titre}</p>
      <p className="mt-2 text-ink-soft">{t.texte}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-x-7 gap-y-2">
        <Link to={vers('/')} className="text-link">
          {t.accueil}
        </Link>
        <Link to="/dashboard" className="text-link">
          {t.tableauDeBord}
        </Link>
      </div>
    </div>
  );
}
