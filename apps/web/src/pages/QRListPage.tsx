import { Link } from 'react-router-dom';
import { QRCodeList } from '@/components/QRCodeList';
import { useQRList } from '@/hooks/useQRList';
import { qrApi } from '@/lib/qrApi';

export default function QRListPage() {
  const {
    qrcodes,
    total,
    page,
    setPage,
    limit,
    setLimit,
    search,
    setSearch,
    type,
    setType,
    isLoading,
    error,
    refetch,
  } = useQRList();

  const totalPages = Math.max(1, Math.ceil(total / limit));

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer définitivement ce QR code ?')) return;
    await qrApi.remove(id);
    await refetch();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-3xl font-semibold text-ink tracking-[-0.02em]">Mes QR codes</h2>
        <Link
          to="/dashboard/qr/new"
          className="rounded-control bg-signal px-3 py-2 text-sm font-semibold text-white hover:bg-signal-deep"
        >
          + Nouveau
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-card bg-card p-4 border border-line">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher un QR code..."
          className="w-full rounded-control border border-ink-mute px-3 py-2 text-sm focus:border-signal-deep sm:w-72"
        />

        <select
          value={type}
          onChange={(e) => setType(e.target.value as typeof type)}
          className="rounded-control border border-ink-mute px-3 py-2 text-sm focus:border-signal-deep"
        >
          <option value="tous">Tous les types</option>
          <option value="statique">Statiques</option>
          <option value="dynamique">Dynamiques</option>
        </select>

        <select
          value={limit}
          onChange={(e) => setLimit(Number(e.target.value))}
          className="rounded-control border border-ink-mute px-3 py-2 text-sm focus:border-signal-deep"
        >
          {[6, 12, 24, 48].map((n) => (
            <option key={n} value={n}>
              {n} / page
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => void refetch()}
          className="rounded-control bg-paper-deep px-3 py-2 text-sm font-semibold text-ink hover:bg-line"
        >
          Rafraîchir
        </button>
      </div>

      {error && (
        <div className="rounded-control bg-danger-soft p-3 text-sm text-danger" role="alert">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <p className="text-ink-soft">Chargement…</p>
        </div>
      ) : (
        <QRCodeList qrcodes={qrcodes} onDelete={handleDelete} />
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            className="rounded-control bg-paper-deep px-3 py-2 text-sm font-medium text-ink hover:bg-line disabled:opacity-50"
          >
            Précédent
          </button>
          <span className="text-sm text-ink-soft">
            Page {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage(page + 1)}
            className="rounded-control bg-paper-deep px-3 py-2 text-sm font-medium text-ink hover:bg-line disabled:opacity-50"
          >
            Suivant
          </button>
        </div>
      )}

      <p className="text-xs text-ink-soft">
        {total} QR code{total !== 1 ? 's' : ''} au total
      </p>
    </div>
  );
}
