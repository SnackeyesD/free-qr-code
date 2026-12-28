import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useEffect, useState, type ReactNode } from 'react';
import { Logo } from '@/components/Logo';

const navItems = [
  { to: '/dashboard', label: "Vue d'ensemble" },
  { to: '/dashboard/qr', label: 'Mes QR codes' },
  { to: '/dashboard/fiches', label: 'Mes fiches' },
  { to: '/dashboard/qr/new', label: "Créer un QR" },
  { to: '/dashboard/templates', label: 'Modèles publics' },
  { to: '/dashboard/api-keys', label: 'Clés API' },
  { to: '/dashboard/settings', label: 'Paramètres' },
];

const adminItems = [
  { to: '/admin', label: 'Vue admin' },
  { to: '/admin/campaigns', label: 'Campagnes' },
  { to: '/admin/templates', label: 'Modèles QR' },
  { to: '/admin/users', label: 'Utilisateurs' },
  { to: '/admin/metrics', label: 'Métriques' },
];

export function DashboardLayout() {
  const { user, isLoading, authReady, logout } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Ferme le drawer à chaque navigation
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Échap + scroll lock pendant que le drawer est ouvert
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  if (!authReady || isLoading) {
    return (
      <div className="theme-encre flex min-h-screen items-center justify-center" aria-busy="true">
        <p>Chargement…</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const isAdmin = user.role === 'admin';

  return (
    <div className="theme-encre flex min-h-screen">
      {menuOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-30 bg-ink/60 lg:hidden"
        />
      )}
      <aside
        id="dashboard-sidebar"
        className={`fixed inset-y-0 left-0 z-40 on-ink flex w-64 shrink-0 flex-col motion-safe:transition-transform motion-safe:duration-200 lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:translate-x-0 ${
          menuOpen ? 'translate-x-0' : '-translate-x-full max-lg:invisible'
        }`}
      >
        <div className="flex h-16 items-center justify-between pl-6 pr-3">
          <Link to="/" className="flex items-center gap-2 font-display text-lg font-semibold tracking-[-0.015em]">
            <Logo className="h-7 w-7 shrink-0" />
            Free QR Code
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Fermer le menu"
            className="flex h-11 w-11 items-center justify-center rounded-control transition-colors hover:bg-paper/10 lg:hidden"
          >
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
              <path d="m5 5 10 10M15 5 5 15" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <nav aria-label="Menu dashboard" className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/dashboard'}
              className={({ isActive }) =>
                `flex min-h-[44px] items-center border-l-[3px] px-3 text-[15px] font-medium transition-colors ${
                  isActive && !(item.to === '/dashboard/qr' && location.pathname === '/dashboard/qr/new')
                    ? 'border-signature bg-paper/10 text-paper'
                    : 'border-transparent text-paper/75 hover:bg-paper/5 hover:text-paper'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          {isAdmin && (
            <>
              <div className="px-3 pb-2 pt-6 font-data text-xs font-semibold uppercase tracking-[0.1em] text-paper/65">
                Administration
              </div>
              {adminItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/admin'}
                  className={({ isActive }) =>
                    `flex min-h-[44px] items-center border-l-[3px] px-3 text-[15px] font-medium transition-colors ${
                      isActive
                        ? 'border-signature bg-paper/10 text-paper'
                        : 'border-transparent text-paper/75 hover:bg-paper/5 hover:text-paper'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </>
          )}
        </nav>
        <div className="border-t border-paper/15 p-4">
          <div className="mb-3 truncate px-3 text-sm font-medium">{user.nom}</div>
          <button
            type="button"
            onClick={() => void logout()}
            className="min-h-[44px] w-full rounded-control border border-paper/40 px-3 text-sm font-semibold transition-colors hover:bg-paper hover:text-ink"
          >
            Déconnexion
          </button>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between gap-4 border-b border-line px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="dashboard-sidebar"
              aria-label="Ouvrir le menu"
              className="-ml-2 flex h-11 w-11 items-center justify-center rounded-control transition-colors hover:bg-paper-deep lg:hidden"
            >
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
                <path d="M3 5h14M3 10h14M3 15h14" strokeLinecap="round" />
              </svg>
            </button>
            <h1 className="text-base font-semibold">Dashboard</h1>
          </div>
          <Link to="/dashboard/settings" className="inline-flex min-h-[44px] items-center whitespace-nowrap text-sm font-medium text-ink-soft transition-colors hover:text-ink">
            Mon compte
          </Link>
        </header>
        <main className="flex-1 p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export function AdminGuard({ children }: { children: ReactNode }) {
  const { user, isLoading, authReady } = useAuth();

  if (!authReady || isLoading) {
    return (
      <div className="theme-encre flex min-h-screen items-center justify-center" aria-busy="true">
        <p>Chargement…</p>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return <Navigate to="/403" replace />;
  }

  return <>{children}</>;
}
