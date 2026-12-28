import { Link } from 'react-router-dom';

export default function ForbiddenPage() {
  return (
    <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center px-4 text-center">
      <h1 className="text-6xl font-semibold text-danger">403</h1>
      <p className="mt-4 text-xl font-semibold text-ink">Accès interdit</p>
      <p className="mt-2 text-ink-soft">Vous n'avez pas les droits nécessaires pour accéder à cette page.</p>
      <Link to="/dashboard" className="mt-6 text-signal-deep hover:text-ink">
        Retour au tableau de bord
      </Link>
    </div>
  );
}
