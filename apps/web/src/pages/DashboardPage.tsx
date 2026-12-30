import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import { toQRCodeListItem, type RecentQRCode, type TopQRCode } from '@/lib/dashboardApi';
import type { QRCode } from '@free-qr/shared-types';
 import { buildPreviewUrl, contenuImprime } from '@/lib/qrPreview';

function formatDate(value: Date | string | undefined): string {
  if (!value) return '—';
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function QRPreviewImage({ qr }: { qr: QRCode }) {
  if (qr.urlImage) {
    return (
      <img
        src={qr.urlImage}
        alt=""
        className="h-12 w-12 shrink-0 rounded-control border border-line bg-white object-contain p-0.5"
      />
    );
  }

  const previewUrl = buildPreviewUrl(contenuImprime(qr), qr.parametres, 96);
  if (!previewUrl) {
    return (
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-control bg-paper-deep text-xs text-ink-soft">
        QR
      </div>
    );
  }
  return (
    <img
      src={previewUrl}
      alt=""
      className="h-12 w-12 shrink-0 rounded-control border border-line bg-white object-contain p-0.5"
    />
  );
  
}

function QRListItem({ qr, showScans }: { qr: QRCode; showScans?: boolean }) {
  const typeLabel = qr.estDynamique ? 'Dynamique' : 'Statique';
  const typeClass = qr.estDynamique
    ? 'bg-ink text-signature'
    : 'bg-paper-deep text-ink';

  return (
    <div className="flex items-center gap-3 rounded-card border border-line bg-card p-4 sm:gap-4">
      <QRPreviewImage qr={qr} />
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className={`inline-flex shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${typeClass}`}>
            {typeLabel}
          </span>
          <span className={`shrink-0 text-xs ${qr.estActif ? 'text-valid' : 'text-danger'}`}>
            {qr.estActif ? 'Actif' : 'Inactif'}
          </span>
        </div>
        <Link
          to={`/dashboard/qr/${qr.id}`}
          className="mt-0.5 block truncate text-sm font-semibold text-ink hover:text-ink"
          title={qr.nom || qr.aliasCourt || qr.contenu}
        >
          {qr.nom || qr.aliasCourt || qr.contenu}
        </Link>
        <p className="truncate text-xs text-ink-soft" title={qr.contenu}>
          {qr.contenu}
        </p>
      </div>
      {showScans && qr.estDynamique && (
        <div className="shrink-0 text-right">
          <div className="text-sm font-semibold text-ink">{qr.nombreScansTotal}</div>
          <div className="text-xs text-ink-soft">scan{qr.nombreScansTotal !== 1 ? 's' : ''}</div>
        </div>
      )}
      {showScans && !qr.estDynamique && (
       <div className="shrink-0 text-right text-xs italic text-ink-soft">Non suivi</div>
     )}
      <div className="hidden shrink-0 text-right text-xs text-ink-soft sm:block">
        <div>{formatDate(qr.dateCreation)}</div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { stats, isLoading, error, refetch } = useDashboardStats();

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-3xl font-semibold text-ink tracking-[-0.02em]">Bonjour, {user?.nom}</h2>
          <p className="mt-2 text-ink-soft">
            Bienvenue sur votre tableau de bord. Voici un aperçu de vos QR codes et de leurs performances.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard/qr/new"
            className="rounded-control bg-signal px-4 py-2 text-sm font-semibold text-white hover:bg-signal-deep"
          >
            Créer un QR
          </Link>
          <Link
            to="/dashboard/qr"
            className="rounded-control bg-card px-4 py-2 text-sm font-semibold text-ink ring-1 ring-inset ring-line-strong hover:bg-paper-deep"
          >
            Voir tous mes QR
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-control bg-danger-soft p-4 text-sm text-danger" role="alert">
          {error}
          <button
            type="button"
            onClick={() => void refetch()}
            className="ml-2 font-semibold underline hover:text-ink"
          >
            Réessayer
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <p className="text-ink-soft">Chargement…</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
            <div className="rounded-card bg-card p-4 sm:p-4 sm:p-6 border border-line">
              <div className="text-sm font-medium text-ink-soft">QR codes</div>
              <div className="mt-2 font-data text-3xl font-semibold tabular-nums text-ink">{(stats?.totalQRCodes ?? 0).toLocaleString('fr-FR')}</div>
            </div>
            <div className="rounded-card bg-card p-4 sm:p-4 sm:p-6 border border-line">
              <div className="text-sm font-medium text-ink-soft">Scans 7j</div>
              <div className="mt-2 font-data text-3xl font-semibold tabular-nums text-ink">{(stats?.scans7j ?? 0).toLocaleString('fr-FR')}</div>
            </div>
            <div className="rounded-card bg-card p-4 sm:p-4 sm:p-6 border border-line">
              <div className="text-sm font-medium text-ink-soft">Scans uniques 7j</div>
              <div className="mt-2 font-data text-3xl font-semibold tabular-nums text-ink">{(stats?.scansUniques7j ?? 0).toLocaleString('fr-FR')}</div>
            </div>
            <div className="rounded-card bg-card p-4 sm:p-4 sm:p-6 border border-line">
              <div className="text-sm font-medium text-ink-soft">Total scans</div>
              <div className="mt-2 font-data text-3xl font-semibold tabular-nums text-ink">{(stats?.totalScans ?? 0).toLocaleString('fr-FR')}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="min-w-0 rounded-card bg-card p-6 border border-line">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-ink">QR codes récents</h3>
                <Link
                  to="/dashboard/qr"
                  className="text-sm font-medium text-signal-deep hover:text-ink"
                >
                  Voir tout
                </Link>
              </div>
              {stats?.recentQRCodes && stats.recentQRCodes.length > 0 ? (
                <div className="space-y-3">
                  {stats.recentQRCodes.map((qr: RecentQRCode) => (
                    <QRListItem key={qr.id} qr={toQRCodeListItem(qr)} />
                  ))}
                </div>
              ) : (
                <div className="rounded-card border border-dashed border-line-strong bg-paper p-6 text-center">
                  <p className="text-sm text-ink-soft">Aucun QR code pour le moment.</p>
                  <Link
                    to="/dashboard/qr/new"
                    className="mt-3 inline-flex rounded-control bg-signal px-3 py-2 text-sm font-semibold text-white hover:bg-signal-deep"
                  >
                    Créer un QR code
                  </Link>
                </div>
              )}
            </div>

            <div className="rounded-card bg-card p-6 border border-line">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-ink">Top QR codes</h3>
                <Link
                  to="/dashboard/qr"
                  className="text-sm font-medium text-signal-deep hover:text-ink"
                >
                  Voir tout
                </Link>
              </div>
              {stats?.topQRcodes && stats.topQRcodes.length > 0 ? (
                <div className="space-y-3">
                  {stats.topQRcodes.map((qr: TopQRCode) => (
                    <QRListItem key={qr.id} qr={toQRCodeListItem(qr)} showScans />
                  ))}
                </div>
              ) : (
                <div className="rounded-card border border-dashed border-line-strong bg-paper p-6 text-center">
                  <p className="text-sm text-ink-soft">Aucune donnée de scan pour le moment.</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
