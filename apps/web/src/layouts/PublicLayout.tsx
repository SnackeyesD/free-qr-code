import { useEffect } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Logo } from '@/components/Logo';
import { equivalents, useLangue, type Textes } from '@/i18n/langue';
import { GITHUB_URL } from '@/seo/metadata';

const NAV_LINK =
  'min-h-[44px] items-center whitespace-nowrap text-sm font-medium text-ink-soft sm:text-[15px] transition-colors hover:text-ink';
const NAV_CTA =
  'inline-flex min-h-[44px] items-center whitespace-nowrap rounded-control bg-ink px-3 text-sm sm:px-4 sm:text-[15px] font-semibold text-paper transition-colors hover:bg-signal-deep';
const FOOTER_LINK =
  'inline-flex min-h-[44px] items-center transition-colors hover:text-signal-deep';

const TEXTES: Textes<
  Record<
    | 'chargement' | 'nav' | 'fonctionnalites' | 'tarifs' | 'connexion' | 'inscription'
    | 'slogan' | 'pied' | 'confidentialite' | 'conditions' | 'github',
    string
  >
> = {
  fr: {
    chargement: 'Chargement…',
    nav: 'Navigation publique',
    fonctionnalites: 'Fonctionnalités',
    tarifs: 'Tarifs',
    connexion: 'Se connecter',
    inscription: "S'inscrire",
    slogan: 'Imprimé à Brazzaville, lu partout.',
    pied: 'Liens de pied de page',
    confidentialite: 'Confidentialité',
    conditions: 'Conditions',
    github: 'GitHub — contribuer au projet',
  },
  en: {
    chargement: 'Loading…',
    nav: 'Main navigation',
    fonctionnalites: 'Features',
    tarifs: 'Pricing',
    connexion: 'Log in',
    inscription: 'Sign up',
    slogan: 'Printed in Brazzaville, read everywhere.',
    pied: 'Footer links',
    confidentialite: 'Privacy',
    conditions: 'Terms',
    github: 'GitHub: contribute to the project',
  },
};

/** Lien vers la même page dans l'autre langue. Absent des pages non traduites. */
function LienLangue({ className }: { className: string }) {
  const { langue } = useLangue();
  const adresses = equivalents(useLocation().pathname);
  if (!adresses) return null;
  const autre = langue === 'fr' ? 'en' : 'fr';
  return (
    <Link to={adresses[autre]} lang={autre} hrefLang={autre} className={className}>
      {autre === 'en' ? 'English' : 'Français'}
    </Link>
  );
}

export function PublicLayout({ children }: { children?: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();
  const { langue, vers } = useLangue();
  const t = TEXTES[langue];
  const navigation = useNavigationType();

  // Un lien ouvre la page en haut ; « précédent » garde la position du navigateur.
  useEffect(() => {
    if (navigation === 'PUSH' && !window.location.hash) window.scrollTo(0, 0);
  }, [location.pathname, navigation]);

  if (isLoading) {
    return (
      <div className="theme-encre flex min-h-screen items-center justify-center" aria-busy="true">
        <p>{t.chargement}</p>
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
            to={vers('/')}
            className="flex min-h-[44px] items-center gap-2 whitespace-nowrap font-display text-[17px] font-semibold tracking-[-0.015em] sm:text-xl"
          >
            <Logo className="h-7 w-7 shrink-0" />
            Free QR Code
          </Link>
          <nav className="flex items-center gap-2.5 sm:gap-6" aria-label={t.nav}>
            <Link to={vers('/features')} className={`${NAV_LINK} hidden sm:inline-flex`}>
              {t.fonctionnalites}
            </Link>
            <Link to={vers('/pricing')} className={`${NAV_LINK} hidden sm:inline-flex`}>
              {t.tarifs}
            </Link>
            <Link to={vers('/docs/api')} className={`${NAV_LINK} hidden md:inline-flex`}>
              API
            </Link>
            <LienLangue className={`${NAV_LINK} hidden sm:inline-flex`} />
            {user ? (
              <Link to="/dashboard" className={NAV_CTA}>
                Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className={`${NAV_LINK} inline-flex`}>
                  {t.connexion}
                </Link>
                <Link to="/register" className={`${NAV_CTA}`}>
                  {t.inscription}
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
          <p>© {new Date().getFullYear()} Free QR Code · {t.slogan}</p>
          <nav aria-label={t.pied} className="flex flex-wrap items-center gap-x-6">
            <Link to={vers('/features')} className={FOOTER_LINK}>{t.fonctionnalites}</Link>
            <Link to={vers('/pricing')} className={FOOTER_LINK}>{t.tarifs}</Link>
            <Link to={vers('/docs/api')} className={FOOTER_LINK}>API</Link>
            <Link to={vers('/legal/privacy')} className={FOOTER_LINK}>{t.confidentialite}</Link>
            <Link to={vers('/legal/terms')} className={FOOTER_LINK}>{t.conditions}</Link>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`${FOOTER_LINK} font-semibold text-ink`}
            >
              {t.github}
            </a>
            <LienLangue className={FOOTER_LINK} />
          </nav>
        </div>
      </footer>
    </div>
  );
}
