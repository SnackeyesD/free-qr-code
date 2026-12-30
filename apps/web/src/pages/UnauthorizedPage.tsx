import { Link } from 'react-router-dom';

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center px-4 text-center">
      <h1 className="text-6xl font-semibold text-warn">401</h1>
      <p className="mt-4 text-xl font-semibold text-ink">Non authentifié</p>
      <p className="mt-2 text-ink-soft">Veuillez vous connecter pour accéder à cette ressource.</p>
      <Link
        to="/login"
        className="mt-6 rounded-control bg-signal px-4 py-2 text-sm font-semibold text-white hover:bg-signal-deep"
      >
        Se connecter
      </Link>
    </div>
  );
}
