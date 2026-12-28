import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { TemplateForm, type TemplateFormData } from '@/components/TemplateForm';
import { buildTemplateDesignFromForm } from '@/components/TemplateForm';
import { TemplateList } from '@/components/TemplateList';
import { useTemplate, useTemplates } from '@/hooks/useTemplates';

export default function AdminTemplatesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    templates,
    total,
    isLoading,
    error,
    filters,
    setFilters,
    refetch,
    createTemplate,
    deleteTemplate,
  } = useTemplates();

  const { template: editingTemplate, isLoading: isEditingTemplate } = useTemplate(editId ?? undefined);

  const totalPages = Math.max(1, Math.ceil(total / filters.limit));

  const handleCreate = async (data: TemplateFormData) => {
    setIsSubmitting(true);
    setFormError(null);
    try {
      await createTemplate({
        nom: data.nom,
        type: data.type,
        contenu: data.contenu,
        estPublic: data.estPublic,
        categorie: data.categorie,
        typeContenu: data.typeContenu,
        parametresParDefaut: buildTemplateDesignFromForm(data),
      });
      closeForm();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Erreur lors de la création du modèle');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (data: TemplateFormData) => {
    if (!editId) return;
    setIsSubmitting(true);
    setFormError(null);
    try {
      await fetch(`/admin/templates/${editId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nom: data.nom,
          type: data.type,
          contenu: data.contenu,
          estPublic: data.estPublic,
          categorie: data.categorie,
          typeContenu: data.typeContenu,
          parametresParDefaut: buildTemplateDesignFromForm(data),
        }),
      });
      closeForm();
      await refetch();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Erreur lors de la mise à jour du modèle');
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeForm = () => {
    searchParams.delete('edit');
    setSearchParams(searchParams);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer définitivement ce modèle ?')) return;
    await deleteTemplate(id);
  };

  const openCreate = () => {
    searchParams.delete('edit');
    setSearchParams({ ...Object.fromEntries(searchParams), new: '1' });
  };

  const closeCreate = () => {
    searchParams.delete('new');
    setSearchParams(searchParams);
  };

  const isCreating = searchParams.get('new') === '1';

  const formDefaultValues = editingTemplate
    ? {
        nom: editingTemplate.nom,
        description: editingTemplate.description ?? '',
        type: 'statique' as const,
        contenu: '',
        estPublic: editingTemplate.estPublic,
        categorie: '',
        typeContenu: editingTemplate.typeContenu ?? 'url',
        taille: editingTemplate.parametresParDefaut?.taille ?? 300,
        correction: editingTemplate.parametresParDefaut?.correction ?? 'M',
        couleur: editingTemplate.parametresParDefaut?.couleur ?? '#000000',
        background: editingTemplate.parametresParDefaut?.background ?? '#FFFFFF',
      }
    : undefined;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-3xl font-semibold text-ink tracking-[-0.02em]">Modèles QR</h2>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-control bg-signal px-3 py-2 text-sm font-semibold text-white hover:bg-signal-deep"
        >
          + Nouveau
        </button>
      </div>

      {(isCreating || editId) && (
        <div className="rounded-card border border-line bg-paper p-4">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-ink">
              {editId ? 'Modifier le modèle' : 'Nouveau modèle'}
            </h3>
            <button
              type="button"
              onClick={() => { closeForm(); closeCreate(); }}
              className="text-sm text-ink-soft hover:text-ink"
            >
              Fermer
            </button>
          </div>
          {formError && (
            <div className="mb-4 rounded-control bg-danger-soft p-3 text-sm text-danger" role="alert">
              {formError}
            </div>
          )}
          {editId && isEditingTemplate ? (
            <div className="py-8 text-center text-ink-soft">Chargement du modèle…</div>
          ) : (
            <TemplateForm
              defaultValues={formDefaultValues}
              onSubmit={editId ? handleUpdate : handleCreate}
              onCancel={() => { closeForm(); closeCreate(); }}
              isSubmitting={isSubmitting}
              submitLabel={editId ? 'Enregistrer' : 'Créer'}
            />
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 rounded-card bg-card p-4 border border-line">
        <input
          type="text"
          value={filters.search}
          onChange={(e) => setFilters({ search: e.target.value })}
          placeholder="Rechercher un modèle..."
          className="w-full rounded-control border border-ink-mute px-3 py-2 text-sm focus:border-signal-deep sm:w-72"
        />

        <select
          value={filters.limit}
          onChange={(e) => setFilters({ limit: Number(e.target.value) })}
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
        <TemplateList templates={templates} onDelete={handleDelete} />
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
        {total} modèle{total !== 1 ? 's' : ''} au total
      </p>
    </div>
  );
}
