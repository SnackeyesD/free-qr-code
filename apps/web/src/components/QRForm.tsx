import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { ModeleQR, QRCodeInput } from '@free-qr/shared-types';
import { useQR } from '@/hooks/useQR';
import { useQRCreate } from '@/hooks/useQRCreate';
import { QRPreview, QRDesignPanel } from '@/components/QRPreview';
import {
  useQRForm,
  QR_CONTENT_OPTIONS,
  QR_TYPES,
} from '@/lib/qrForm';

interface QRCreateFormProps {
  /** Modèle public dont on préremplit le type de contenu et le design. */
  template?: ModeleQR | null;
}

export function QRCreateForm({ template = null }: QRCreateFormProps) {
  const navigate = useNavigate();
  const { create, isLoading: isCreating, error, resetError } = useQRCreate();
  const {
    contentType,
    setContentType,
    qrType,
    setQrType,
    values,
    updateValue,
    design,
    setDesignValue,
    alias,
    setAlias,
    encodedContent,
    fields,
    isValid,
  } = useQRForm(
    template?.typeContenu ?? 'url',
    'dynamique',
    template?.parametresParDefaut,
  );

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => resetError(), 5000);
      return () => clearTimeout(timer);
    }
  }, [error, resetError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    const input: QRCodeInput = {
      type: qrType,
      contenu: encodedContent,
      typeContenu: contentType,
      design,
    };

    const created = await create(input);
    if (created) {
      navigate(`/dashboard/qr/${created.id}`);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-control bg-danger-soft p-3 text-sm text-danger" role="alert">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6 rounded-card bg-card p-6 border border-line">
          <div>
            <label htmlFor="qr-type" className="block text-sm font-medium text-ink">
              Type de QR
            </label>
            <div className="mt-2 flex gap-2">
              {QR_TYPES.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setQrType(option.value)}
                  className={`flex-1 rounded-control px-3 py-2 text-sm font-medium ${
                    qrType === option.value
                      ? 'bg-signal text-white'
                      : 'bg-paper-deep text-ink hover:bg-line'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="content-type" className="block text-sm font-medium text-ink">
              Contenu
            </label>
            <select
              id="content-type"
              value={contentType}
              onChange={(e) => setContentType(e.target.value as typeof contentType)}
              className="mt-1 block w-full rounded-control border border-ink-mute px-3 py-2 text-sm focus:border-signal-deep"
            >
              {QR_CONTENT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {fields.map((field) => (
            <div key={field.key}>
              <label htmlFor={`field-${field.key}`} className="block text-sm font-medium text-ink">
                {field.label}
                {field.required && <span className="text-danger">*</span>}
              </label>
              {field.type === 'textarea' ? (
                <textarea
                  id={`field-${field.key}`}
                  value={values[field.key] || ''}
                  onChange={(e) => updateValue(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  rows={4}
                  className="mt-1 block w-full rounded-control border border-ink-mute px-3 py-2 text-sm focus:border-signal-deep"
                />
              ) : field.type === 'select' ? (
                <select
                  id={`field-${field.key}`}
                  value={values[field.key] || ''}
                  onChange={(e) => updateValue(field.key, e.target.value)}
                  className="mt-1 block w-full rounded-control border border-ink-mute px-3 py-2 text-sm focus:border-signal-deep"
                >
                  <option value="">-- Sélectionner --</option>
                  {field.options?.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id={`field-${field.key}`}
                  type={field.type}
                  value={values[field.key] || ''}
                  onChange={(e) => updateValue(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  className="mt-1 block w-full rounded-control border border-ink-mute px-3 py-2 text-sm focus:border-signal-deep"
                />
              )}
            </div>
          ))}

          {qrType === 'dynamique' && (
            <div>
              <label htmlFor="qr-alias" className="block text-sm font-medium text-ink">
                Alias court (optionnel)
              </label>
              <input
                id="qr-alias"
                type="text"
                value={alias}
                onChange={(e) => setAlias(e.target.value)}
                placeholder="mon-lien"
                className="mt-1 block w-full rounded-control border border-ink-mute px-3 py-2 text-sm focus:border-signal-deep"
              />
            </div>
          )}

          <div>
            <h3 className="text-sm font-semibold text-ink">Design</h3>
            <div className="mt-3">
              <QRDesignPanel design={design} setDesignValue={setDesignValue} />
            </div>
          </div>
        </div>

        <div className="space-y-4 rounded-card bg-card p-6 border border-line">
          <h3 className="text-sm font-semibold text-ink">Aperçu</h3>
          <div className="flex justify-center">
            <QRPreview content={encodedContent} design={design} size={260} />
          </div>

          <div className="rounded-control bg-paper p-3">
            <p className="text-xs font-medium text-ink">Contenu encodé :</p>
            <p className="mt-1 break-all text-xs text-ink-soft">{encodedContent || 'Aucun contenu'}</p>
          </div>

          <button
            type="submit"
            disabled={!isValid || isCreating}
            className="btn btn-primary w-full"
          >
            {isCreating ? 'Création…' : 'Créer le QR code'}
          </button>
        </div>
      </div>
    </form>
  );
}

export function QREditForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { qr, isLoading, error, update, toggleActive } = useQR(id);
  const { design, setDesignValue, encodedContent } = useQRForm();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-ink-soft">Chargement…</p>
      </div>
    );
  }

  if (error || !qr) {
    return (
      <div className="rounded-control bg-danger-soft p-4 text-sm text-danger">
        {error || 'QR code introuvable.'}
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await update({
      contenu: encodedContent || qr.contenu,
      typeContenu: qr.typeContenu,
      parametres: design,
    });
    if (result) {
      navigate(`/dashboard/qr/${result.id}`);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6 rounded-card bg-card p-6 border border-line">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-ink">Type</p>
              <p className="text-sm text-ink">{qr.estDynamique ? 'Dynamique' : 'Statique'}</p>
            </div>
            <button
              type="button"
              onClick={() => void toggleActive()}
              className={`rounded-control px-3 py-1.5 text-sm font-medium ${
                qr.estActif
                  ? 'bg-danger-soft text-danger hover:bg-danger/20'
                  : 'bg-valid-soft text-valid hover:bg-valid/20'
              }`}
            >
              {qr.estActif ? 'Désactiver' : 'Activer'}
            </button>
          </div>

          <div>
            <QRDesignPanel design={design} setDesignValue={setDesignValue} />
          </div>
        </div>

        <div className="space-y-4 rounded-card bg-card p-6 border border-line">
          <h3 className="text-sm font-semibold text-ink">Aperçu</h3>
          <div className="flex justify-center">
            <QRPreview content={qr.contenu} design={design} size={260} />
          </div>

          <button
            type="submit"
            className="w-full rounded-control bg-signal px-3 py-2 text-sm font-semibold text-white hover:bg-signal-deep"
          >
            Enregistrer les modifications
          </button>
        </div>
      </div>
    </form>
  );
}
