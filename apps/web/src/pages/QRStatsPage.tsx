import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQRStats } from '@/hooks/useQRStats';

export default function QRStatsPage() {
  const { id } = useParams<{ id: string }>();
  const { stats, dailyStats, recentScans, isLoading, error, period, setPeriod } = useQRStats(id);

  const deviceEntries = useMemo(() => {
    if (!stats?.appareils) return [];
    return Object.entries(stats.appareils).sort((a, b) => b[1] - a[1]);
  }, [stats]);

  const countryEntries = useMemo(() => {
    if (!stats?.pays) return [];
    return Object.entries(stats.pays).sort((a, b) => b[1] - a[1]);
  }, [stats]);

  const maxDaily = useMemo(() => {
    if (!dailyStats.length) return 0;
    return Math.max(...dailyStats.map((d) => d.nombreScans));
  }, [dailyStats]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-ink-soft">Chargement…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <div className="rounded-control bg-danger-soft p-4 text-sm text-danger">{error}</div>
        <Link
          to="/dashboard/qr"
          className="inline-flex rounded-control bg-paper-deep px-3 py-2 text-sm font-semibold text-ink hover:bg-line"
        >
          Retour à la liste
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-ink tracking-[-0.02em]">Statistiques</h2>
          <p className="mt-1 text-sm text-ink-soft">
            Performance du QR code sur la période sélectionnée.
          </p>
        </div>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="rounded-control border border-ink-mute px-3 py-2 text-sm focus:border-signal-deep"
        >
          <option value="24h">24 dernières heures</option>
          <option value="7j">7 derniers jours</option>
          <option value="30j">30 derniers jours</option>
          <option value="90j">90 derniers jours</option>
          <option value="1an">1 an</option>
        </select>
        <Link
          to={`/dashboard/qr/${id}`}
          className="rounded-control bg-paper-deep px-3 py-2 text-sm font-semibold text-ink hover:bg-line"
        >
          Retour au détail
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-card bg-card p-6 border border-line">
          <p className="text-sm font-medium text-ink-soft">Total scans</p>
          <p className="mt-2 font-data text-3xl font-semibold tabular-nums text-ink">{stats?.totalScans ?? 0}</p>
        </div>
        <div className="rounded-card bg-card p-6 border border-line">
          <p className="text-sm font-medium text-ink-soft">Scans uniques</p>
          <p className="mt-2 font-data text-3xl font-semibold tabular-nums text-ink">{stats?.scansUniques ?? 0}</p>
        </div>
        <div className="rounded-card bg-card p-6 border border-line">
          <p className="text-sm font-medium text-ink-soft">Taux d'unicité</p>
          <p className="mt-2 font-data text-3xl font-semibold tabular-nums text-ink">
            {stats?.totalScans
              ? `${Math.round((stats.scansUniques / stats.totalScans) * 100)}%`
              : '0%'}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-card bg-card p-6 border border-line">
          <h3 className="text-sm font-semibold text-ink">Appareils</h3>
          {deviceEntries.length === 0 ? (
            <p className="mt-4 text-sm text-ink-soft">Aucune donnée disponible.</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {deviceEntries.map(([device, count]) => (
                <li key={device} className="flex items-center justify-between text-sm">
                  <span className="text-ink">{device}</span>
                  <span className="font-medium text-ink">{count}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-card bg-card p-6 border border-line">
          <h3 className="text-sm font-semibold text-ink">Pays</h3>
          {countryEntries.length === 0 ? (
            <p className="mt-4 text-sm text-ink-soft">Aucune donnée disponible.</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {countryEntries.map(([country, count]) => (
                <li key={country} className="flex items-center justify-between text-sm">
                  <span className="text-ink">{country}</span>
                  <span className="font-medium text-ink">{count}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="rounded-card bg-card p-6 border border-line">
        <h3 className="text-sm font-semibold text-ink">Scans par jour</h3>
        {dailyStats.length === 0 ? (
          <p className="mt-4 text-sm text-ink-soft">Aucune donnée disponible.</p>
        ) : (
          <div className="mt-4 flex h-48 items-stretch gap-1 overflow-x-auto">
            {dailyStats.map((day) => {
              const height = maxDaily ? `${Math.max((day.nombreScans / maxDaily) * 100, 4)}%` : '4%';
              const label = new Date(day.date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
              return (
                <div key={day.id} className="flex h-full flex-col items-center gap-1">
                  <div className="flex min-h-0 w-6 flex-1 items-end">
                    <div
                      className="w-full rounded-t-tag bg-ink"
                      style={{ height }}
                      title={`${label}: ${day.nombreScans} scans`}
                    />
                  </div>
                  <span className="text-xs text-ink-soft">{label}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="rounded-card bg-card p-6 border border-line">
        <h3 className="text-sm font-semibold text-ink">Scans récents</h3>
        {recentScans.length === 0 ? (
          <p className="mt-4 text-sm text-ink-soft">Aucun scan récent.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-line">
                <tr>
                  <th className="pb-2 text-left font-medium text-ink-soft">Date</th>
                  <th className="pb-2 text-left font-medium text-ink-soft">Pays</th>
                  <th className="pb-2 text-left font-medium text-ink-soft">Appareil</th>
                  <th className="pb-2 text-left font-medium text-ink-soft">IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {recentScans.map((scan) => (
                  <tr key={scan.id}>
                    <td className="py-2 text-ink">
                      {new Date(scan.dateScan).toLocaleString('fr-FR')}
                    </td>
                    <td className="py-2 text-ink">{scan.pays || '—'}</td>
                    <td className="py-2 text-ink">{scan.userAgent || '—'}</td>
                    <td className="py-2 text-ink">{scan.adresseIP}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
