import { Link } from 'react-router-dom';

export default function ServerErrorPage() {
  return (
    <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center px-4 text-center">
      <h1 className="text-6xl font-semibold text-ink-soft">500</h1>
      <p className="mt-4 text-xl font-semibold text-ink">Erreur serveur</p>
      <p className="mt-2 text-ink-soft">Une erreur inattendue s'est produite. Veuillez réessayer plus tard.</p>
      <Link to="/" className="mt-6 text-signal-deep hover:text-ink">
        Retour à l'accueil
      </Link>
    </div>
  );
}
