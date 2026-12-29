import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Logo } from '@/components/Logo';
import { GITHUB_URL } from '@/seo/metadata';

const NAV_LINK =
  'min-h-[44px] items-center whitespace-nowrap text-sm font-medium text-ink-soft sm:text-[15px] transition-colors hover:text-ink';
const NAV_CTA =
  'inline-flex min-h-[44px] items-center whitespace-nowrap rounded-control bg-ink px-3 text-sm sm:px-4 sm:text-[15px] font-semibold text-paper transition-colors hover:bg-signal-deep';
const FOOTER_LINK =
  'inline-flex min-h-[44px] items-center transition-colors hover:text-signal-deep';

export function PublicLayout({ children }: { children?: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="theme-encre flex min-h-screen items-center justify-center" aria-busy="true">
        <p>Chargement…</p>
      </div>
    );
  }

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/dashboard';

  if (user && (location.pathname === '/login' || location.pathname === '/register')) {
    return <Navigate to={from} replace />;
  }

  return (
    <div className="theme-encre flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-paper">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="flex min-h-[44px] items-center gap-2 whitespace-nowrap font-display text-[17px] font-semibold tracking-[-0.015em] sm:text-xl"
          >
            <Logo className="h-7 w-7 shrink-0" />
            Free QR Code
          </Link>
          <nav className="flex items-center gap-2.5 sm:gap-6" aria-label="Navigation publique">
            <Link to="/features" className={`${NAV_LINK} hidden sm:inline-flex`}>
              Fonctionnalités
            </Link>
            <Link to="/pricing" className={`${NAV_LINK} hidden sm:inline-flex`}>
              Tarifs
            </Link>
            <Link to="/docs/api" className={`${NAV_LINK} hidden md:inline-flex`}>
              API
            </Link>
            {user ? (
              <Link to="/dashboard" className={NAV_CTA}>
                Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className={`${NAV_LINK} inline-flex`}>
                  Se connecter
                </Link>
                <Link to="/register" className={`${NAV_CTA}`}>
                  S'inscrire
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="flex-1">
        {children || <Outlet />}
      </main>
      <footer className="border-t border-line bg-paper py-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 text-sm text-ink-soft sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <p>© {new Date().getFullYear()} Free QR Code · Imprimé à Brazzaville, lu partout.</p>
          <nav aria-label="Liens de pied de page" className="flex flex-wrap items-center gap-x-6">
            <Link to="/features" className={FOOTER_LINK}>Fonctionnalités</Link>
            <Link to="/pricing" className={FOOTER_LINK}>Tarifs</Link>
            <Link to="/docs/api" className={FOOTER_LINK}>API</Link>
            <Link to="/legal/privacy" className={FOOTER_LINK}>Confidentialité</Link>
            <Link to="/legal/terms" className={FOOTER_LINK}>Conditions</Link>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`${FOOTER_LINK} font-semibold text-ink`}
            >
              GitHub — contribuer au projet
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
