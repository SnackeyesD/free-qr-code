import type { Utilisateur } from '@free-qr/shared-types';

interface UserListProps {
  users: Utilisateur[];
  onToggleActive?: (id: string, estActif: boolean) => void;
  onChangeRole?: (id: string, role: 'utilisateur' | 'admin') => void;
  onDelete?: (id: string) => void;
}

export function UserList({ users, onToggleActive, onChangeRole, onDelete }: UserListProps) {
  if (users.length === 0) {
    return (
      <div className="rounded-card border border-dashed border-line-strong bg-paper p-8 text-center">
        <p className="text-ink-soft">Aucun utilisateur trouvé.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-card border border-line bg-card">
      <table className="min-w-full divide-y divide-line">
        <thead className="bg-paper">
          <tr>
            <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-ink-soft">
              Nom
            </th>
            <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-ink-soft">
              Email
            </th>
            <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-ink-soft">
              Rôle
            </th>
            <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-ink-soft">
              Statut
            </th>
            <th scope="col" className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-ink-soft">
              Inscription
            </th>
            <th scope="col" className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-ink-soft">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {users.map((user) => (
            <UserRow
              key={user.id}
              user={user}
              onToggleActive={onToggleActive}
              onChangeRole={onChangeRole}
              onDelete={onDelete}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface UserRowProps {
  user: Utilisateur;
  onToggleActive?: (id: string, estActif: boolean) => void;
  onChangeRole?: (id: string, role: 'utilisateur' | 'admin') => void;
  onDelete?: (id: string) => void;
}

function UserRow({ user, onToggleActive, onChangeRole, onDelete }: UserRowProps) {
  return (
    <tr className="hover:bg-paper-deep">
      <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-ink">{user.nom}</td>
      <td className="whitespace-nowrap px-4 py-3 text-sm text-ink-soft">{user.email}</td>
      <td className="whitespace-nowrap px-4 py-3 text-sm text-ink-soft">
        {onChangeRole ? (
          <select
            value={user.role}
            onChange={(e) => onChangeRole(user.id, e.target.value as 'utilisateur' | 'admin')}
            className="rounded-control border border-ink-mute px-2 py-1 text-xs focus:border-signal-deep"
          >
            <option value="utilisateur">Utilisateur</option>
            <option value="admin">Admin</option>
          </select>
        ) : (
          <span className="capitalize">{user.role}</span>
        )}
      </td>
      <td className="whitespace-nowrap px-4 py-3 text-sm">
        <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${user.estActif ? 'bg-valid-soft text-valid' : 'bg-danger-soft text-danger'}`}>
          {user.estActif ? 'Actif' : 'Inactif'}
        </span>
      </td>
      <td className="whitespace-nowrap px-4 py-3 text-sm text-ink-soft">
        {user.dateInscription ? new Date(user.dateInscription).toLocaleDateString('fr-FR') : '—'}
      </td>
      <td className="whitespace-nowrap px-4 py-3 text-right text-sm font-medium">
        <div className="flex items-center justify-end gap-2">
          {onToggleActive && (
            <button
              type="button"
              onClick={() => onToggleActive(user.id, !user.estActif)}
              className="rounded-control bg-paper-deep px-2 py-1 text-xs font-medium text-ink hover:bg-line"
            >
              {user.estActif ? 'Désactiver' : 'Activer'}
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(user.id)}
              className="rounded-control px-2 py-1 text-xs font-medium text-danger hover:bg-danger-soft"
            >
              Supprimer
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}
