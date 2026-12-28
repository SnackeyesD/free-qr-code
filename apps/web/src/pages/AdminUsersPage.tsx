import { UserList } from '@/components/UserList';
import { useUsers } from '@/hooks/useUsers';

export default function AdminUsersPage() {
  const {
    users,
    total,
    isLoading,
    error,
    filters,
    setFilters,
    refetch,
    toggleActive,
    changeRole,
    deleteUser,
  } = useUsers();

  const totalPages = Math.max(1, Math.ceil(total / filters.limit));

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer définitivement cet utilisateur ?')) return;
    await deleteUser(id);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-3xl font-semibold text-ink tracking-[-0.02em]">Utilisateurs</h2>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-card bg-card p-4 border border-line">
        <input
          type="text"
          value={filters.search}
          onChange={(e) => setFilters({ search: e.target.value })}
          placeholder="Rechercher un utilisateur..."
          className="w-full rounded-control border border-ink-mute px-3 py-2 text-sm focus:border-signal-deep sm:w-72"
        />

        <select
          value={filters.role}
          onChange={(e) => setFilters({ role: e.target.value as typeof filters.role })}
          className="rounded-control border border-ink-mute px-3 py-2 text-sm focus:border-signal-deep"
        >
          <option value="">Tous les rôles</option>
          <option value="utilisateur">Utilisateur</option>
          <option value="admin">Admin</option>
        </select>

        <select
          value={filters.limit}
          onChange={(e) => setFilters({ limit: Number(e.target.value) })}
          className="rounded-control border border-ink-mute px-3 py-2 text-sm focus:border-signal-deep"
        >
          {[10, 25, 50, 100].map((n) => (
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
        <UserList
          users={users}
          onToggleActive={toggleActive}
          onChangeRole={changeRole}
          onDelete={handleDelete}
        />
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={filters.page <= 1}
            onClick={() => setFilters({ page: filters.page - 1 })}
            className="rounded-control bg-paper-deep px-3 py-2 text-sm font-medium text-ink hover:bg-line disabled:opacity-50"
          >
            Précédent
          </button>
          <span className="text-sm text-ink-soft">
            Page {filters.page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={filters.page >= totalPages}
            onClick={() => setFilters({ page: filters.page + 1 })}
            className="rounded-control bg-paper-deep px-3 py-2 text-sm font-medium text-ink hover:bg-line disabled:opacity-50"
          >
            Suivant
          </button>
        </div>
      )}

      <p className="text-xs text-ink-soft">
        {total} utilisateur{total !== 1 ? 's' : ''} au total
      </p>
    </div>
  );
}
