import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center px-4 text-center">
      <h1 className="font-display text-8xl font-semibold tracking-[-0.03em]">404</h1>
      <p className="mt-4 font-display text-2xl font-semibold">Page introuvable</p>
      <p className="mt-2 text-ink-soft">La page que vous recherchez n'existe pas ou a été déplacée.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-x-7 gap-y-2">
        <Link to="/" className="text-link">
          Retour à l'accueil
        </Link>
        <Link to="/dashboard" className="text-link">
          Tableau de bord
        </Link>
      </div>
    </div>
  );
}
