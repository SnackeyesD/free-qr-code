import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Logo } from '@/components/Logo';
import { GITHUB_URL } from '@/seo/metadata';

export function PublicLayout({ children }: { children?: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center" aria-busy="true">
        <p>Chargement…</p>
      </div>
    );
  }

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/dashboard';

  if (user && (location.pathname === '/login' || location.pathname === '/register')) {
    return <Navigate to={from} replace />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Link to="/" className="flex items-center gap-2 whitespace-nowrap text-lg font-bold text-indigo-600 sm:text-xl">
              <Logo className="h-7 w-7 shrink-0" />
              Free QR Code
            </Link>
            <nav className="flex items-center gap-2 sm:gap-4" aria-label="Navigation publique">
              <Link to="/features" className="hidden text-sm font-medium text-gray-700 transition-colors hover:text-indigo-600 sm:inline-block">
                Fonctionnalités
              </Link>
              <Link to="/pricing" className="hidden text-sm font-medium text-gray-700 transition-colors hover:text-indigo-600 sm:inline-block">
                Tarifs
              </Link>
              {user ? (
                <Link
                  to="/dashboard"
                  className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
                >
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/login" className="whitespace-nowrap text-sm font-semibold text-gray-900 transition-colors hover:text-indigo-600">
                    Se connecter
                  </Link>
                  <Link
                    to="/register"
                    className="whitespace-nowrap rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
                  >
                    S'inscrire
                  </Link>
                </>
              )}
            </nav>
          </div>
        </div>
      </header>
      <main className="flex-1">
        {children || <Outlet />}
      </main>
      <footer className="border-t border-gray-200 bg-white py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-4 text-center text-sm text-gray-500 sm:flex-row sm:justify-between sm:text-left">
          <p>© {new Date().getFullYear()} Free QR Code</p>
          <nav aria-label="Liens de pied de page" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <Link to="/features" className="hover:text-indigo-600">Fonctionnalités</Link>
            <Link to="/pricing" className="hover:text-indigo-600">Tarifs</Link>
            <Link to="/legal/privacy" className="hover:text-indigo-600">Confidentialité</Link>
            <Link to="/legal/terms" className="hover:text-indigo-600">Conditions</Link>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-gray-700 hover:text-indigo-600"
            >
              GitHub — contribuer au projet
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
