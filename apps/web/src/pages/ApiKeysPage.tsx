import { useMemo, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useApiKeys } from '@/hooks/useApiKeys';
import type { PermissionCleApi } from '@free-qr/shared-types';

const ALL_PERMISSIONS: PermissionCleApi[] = [
  'qrcodes:read',
  'qrcodes:create',
  'qrcodes:update',
  'qrcodes:delete',
  'stats:read',
  'fiches:read',
  'fiches:create',
  'fiches:update',
  'fiches:delete',
  'admin:campaigns',
  'admin:templates',
];

const USER_PERMISSIONS: PermissionCleApi[] = [
  'qrcodes:read',
  'qrcodes:create',
  'qrcodes:update',
  'qrcodes:delete',
  'stats:read',
  'fiches:read',
  'fiches:create',
  'fiches:update',
  'fiches:delete',
];

function formatDate(value: Date | string | undefined): string {
  if (!value) return '—';
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formatDateTime(value: Date | string | undefined): string {
  if (!value) return '—';
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function permissionLabel(permission: PermissionCleApi): string {
  switch (permission) {
    case 'qrcodes:read':
      return 'Lire les QR codes';
    case 'qrcodes:create':
      return 'Créer des QR codes';
    case 'qrcodes:update':
      return 'Modifier des QR codes';
    case 'qrcodes:delete':
      return 'Supprimer des QR codes';
    case 'stats:read':
      return 'Lire les statistiques';
    case 'fiches:read':
      return 'Lire les fiches';
    case 'fiches:create':
      return 'Créer des fiches';
    case 'fiches:update':
      return 'Modifier des fiches';
    case 'fiches:delete':
      return 'Supprimer des fiches';
    case 'admin:campaigns':
      return 'Admin : campagnes';
    case 'admin:templates':
      return 'Admin : modèles';
    default:
      return permission;
  }
}

export default function ApiKeysPage() {
  const { user } = useAuth();
  const { keys, isLoading, error, refetch, createKey, revokeKey } = useApiKeys();

  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState('');
  const [selectedPermissions, setSelectedPermissions] = useState<PermissionCleApi[]>([]);
  const [dateExpiration, setDateExpiration] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [newKey, setNewKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const availablePermissions = useMemo(() => {
    if (user?.role === 'admin') return ALL_PERMISSIONS;
    return USER_PERMISSIONS;
  }, [user?.role]);

  function resetForm() {
    setName('');
    setSelectedPermissions([]);
    setDateExpiration('');
    setFormError(null);
  }

  function handleOpenCreate() {
    resetForm();
    setNewKey(null);
    setCopied(false);
    setIsCreating(true);
  }

  function handleCloseCreate() {
    setIsCreating(false);
    setNewKey(null);
    resetForm();
  }

  function togglePermission(permission: PermissionCleApi) {
    setSelectedPermissions((prev) =>
      prev.includes(permission) ? prev.filter((p) => p !== permission) : [...prev, permission],
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (!name.trim()) {
      setFormError('Le nom est requis.');
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await createKey({
        nom: name.trim(),
        permissions: selectedPermissions.length > 0 ? selectedPermissions : undefined,
        dateExpiration: dateExpiration || undefined,
      });
      setNewKey(created.cle ?? null);
      resetForm();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Erreur lors de la création de la clé');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCopy() {
    if (!newKey) return;
    try {
      await navigator.clipboard.writeText(newKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function handleRevoke(id: string, keyName: string) {
    if (!confirm(`Révoquer la clé « ${keyName} » ? Cette action est irréversible.`)) return;
    try {
      await revokeKey(id);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Erreur lors de la révocation');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-3xl font-semibold text-ink tracking-[-0.02em]">Clés API</h2>
          <p className="mt-2 text-ink-soft">
            Gérez vos clés d'accès pour l'API Free QR. Passez la clé dans le
            header <code className="font-data">X-API-Key</code> (ou
            <code className="font-data"> Authorization: ApiKey &lt;clé&gt;</code>).
            Gardez vos clés secrètes.{' '}
            <a href="/docs/api" className="font-semibold text-ink underline decoration-signal underline-offset-4">
              Documentation de l’API
            </a>
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="rounded-control bg-signal px-4 py-2 text-sm font-semibold text-white hover:bg-signal-deep"
        >
          Créer une clé API
        </button>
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

      {isCreating && (
        <div className="rounded-card border border-line bg-card p-6">
          <h3 className="text-lg font-semibold text-ink">Nouvelle clé API</h3>

          {newKey ? (
            <div className="mt-4 space-y-4">
              <div className="rounded-control bg-warn-soft p-4 text-sm text-warn">
                Copiez la clé ci-dessous maintenant. Elle ne sera plus affichée ensuite.
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={newKey}
                  className="flex-1 rounded-control border border-ink-mute bg-paper px-3 py-2 text-sm font-data text-ink"
                />
                <button
                  type="button"
                  onClick={handleCopy}
                  className="rounded-control bg-signal px-4 py-2 text-sm font-semibold text-white hover:bg-signal-deep"
                >
                  {copied ? 'Copié !' : 'Copier'}
                </button>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleCloseCreate}
                  className="rounded-control bg-card px-4 py-2 text-sm font-semibold text-ink ring-1 ring-inset ring-line-strong hover:bg-paper-deep"
                >
                  Terminé
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {formError && (
                <div className="rounded-control bg-danger-soft p-3 text-sm text-danger" role="alert">
                  {formError}
                </div>
              )}

              <div>
                <label htmlFor="key-name" className="block text-sm font-medium text-ink">
                  Nom
                </label>
                <input
                  id="key-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="ex. Mon intégration mobile"
                  className="mt-1 w-full rounded-control border border-ink-mute px-3 py-2 text-sm focus:border-signal-deep"
                />
              </div>

              <div>
                <span className="block text-sm font-medium text-ink">Permissions</span>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {availablePermissions.map((permission) => (
                    <label
                      key={permission}
                      className="flex items-center gap-2 rounded-control border border-line p-2 hover:bg-paper-deep"
                    >
                      <input
                        type="checkbox"
                        checked={selectedPermissions.includes(permission)}
                        onChange={() => togglePermission(permission)}
                        className="h-4 w-4 rounded border-ink-mute text-signal-deep"
                      />
                      <span className="text-sm text-ink">{permissionLabel(permission)}</span>
                    </label>
                  ))}
                </div>
                {selectedPermissions.length === 0 && (
                  <p className="mt-1 text-xs text-ink-soft">
                    Sans permission, la clé ne pourra appeler aucune route.
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="key-expiration" className="block text-sm font-medium text-ink">
                  Date d'expiration (optionnelle)
                </label>
                <input
                  id="key-expiration"
                  type="datetime-local"
                  value={dateExpiration}
                  onChange={(e) => setDateExpiration(e.target.value)}
                  className="mt-1 rounded-control border border-ink-mute px-3 py-2 text-sm focus:border-signal-deep"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="rounded-control bg-card px-4 py-2 text-sm font-semibold text-ink ring-1 ring-inset ring-line-strong hover:bg-paper-deep"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-control bg-signal px-4 py-2 text-sm font-semibold text-white hover:bg-signal-deep disabled:opacity-50"
                >
                  {isSubmitting ? 'Création…' : 'Créer'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <p className="text-ink-soft">Chargement…</p>
        </div>
      ) : keys.length === 0 ? (
        <div className="rounded-card border border-dashed border-line-strong bg-paper p-8 text-center">
          <p className="text-sm text-ink-soft">Aucune clé API pour le moment.</p>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="mt-3 inline-flex rounded-control bg-signal px-3 py-2 text-sm font-semibold text-white hover:bg-signal-deep"
          >
            Créer une clé API
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-card border border-line bg-card">
          <table className="min-w-full divide-y divide-line">
            <thead className="bg-paper">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-ink-soft">
                  Nom
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-ink-soft">
                  Préfixe
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-ink-soft">
                  Permissions
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-ink-soft">
                  Créée le
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-ink-soft">
                  Expiration
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-ink-soft">
                  Dernière utilisation
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-ink-soft">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {keys.map((key) => (
                <tr key={key.id} className="hover:bg-paper-deep">
                  <td className="px-4 py-3 text-sm font-medium text-ink">{key.nom}</td>
                  <td className="px-4 py-3 text-sm text-ink-soft">
                    {key.prefix ? `${key.prefix}…` : '—'}
                  </td>
                  <td className="px-4 py-3 text-sm text-ink-soft">
                    {key.permissions.length === 0 ? (
                      <span>Aucune</span>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {key.permissions.map((p) => (
                          <span
                            key={p}
                            className="inline-flex rounded-full bg-paper-deep px-2 py-0.5 text-xs font-medium text-signal-deep"
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-ink-soft">
                    {formatDate(key.dateCreation)}
                  </td>
                  <td className="px-4 py-3 text-sm text-ink-soft">
                    {formatDateTime(key.dateExpiration)}
                  </td>
                  <td className="px-4 py-3 text-sm text-ink-soft">
                    {formatDateTime(key.derniereUtilisation)}
                  </td>
                  <td className="px-4 py-3 text-right text-sm">
                    <button
                      type="button"
                      onClick={() => void handleRevoke(key.id, key.nom)}
                      className="font-medium text-danger hover:text-ink"
                    >
                      Révoquer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
