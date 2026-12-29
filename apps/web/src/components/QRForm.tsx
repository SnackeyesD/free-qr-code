import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { ModeleQR, QRCode, QRCodeInput, QRCodeUpdateInput } from '@free-qr/shared-types';
import { useQR } from '@/hooks/useQR';
import { useQRCreate } from '@/hooks/useQRCreate';
import { QRPreview, QRDesignPanel } from '@/components/QRPreview';
import {
  useQRForm,
  QR_CONTENT_OPTIONS,
  QR_TYPES,
} from '@/lib/qrForm';
import { contenuImprime } from '@/lib/qrPreview';

const CHAMP = 'mt-1 block w-full rounded-control border border-ink-mute px-3 py-2 text-sm focus:border-signal-deep';

function ChampNom({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label htmlFor="qr-nom" className="block text-sm font-medium text-ink">
        Nom (optionnel)
      </label>
      <input
        id="qr-nom"
        type="text"
        value={value}
        maxLength={120}
        onChange={(e) => onChange(e.target.value)}
        placeholder="ex. Menu terrasse"
        aria-describedby="qr-nom-aide"
        className={CHAMP}
      />
      <p id="qr-nom-aide" className="mt-1 text-xs text-ink-soft">
        Pour vous y retrouver. Jamais visible au scan.
      </p>
    </div>
  );
}

function ChampExpiration({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label htmlFor="qr-expiration" className="block text-sm font-medium text-ink">
        Expire le (optionnel)
      </label>
      <input
        id="qr-expiration"
        type="datetime-local"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby="qr-expiration-aide"
        className={CHAMP}
      />
      <p id="qr-expiration-aide" className="mt-1 text-xs text-ink-soft">
        Après cette date, le QR code ne mène plus à rien. Vous pourrez la changer.
      </p>
    </div>
  );
}

/** Date ISO vers la valeur locale attendue par `datetime-local`. */
function versChampDate(iso: Date | string | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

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

  const [nom, setNom] = useState('');
  const [expiration, setExpiration] = useState('');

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
      ...(nom.trim() ? { nom: nom.trim() } : {}),
      ...(alias.trim() && qrType === 'dynamique' ? { aliasCourt: alias.trim() } : {}),
      ...(expiration && qrType === 'dynamique' ? { dateExpiration: new Date(expiration).toISOString() } : {}),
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
          <ChampNom value={nom} onChange={setNom} />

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
                onChange={(e) => setAlias(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                placeholder="menu-terrasse"
                minLength={3}
                maxLength={40}
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                title="Lettres sans accent, chiffres et tirets, 3 caractères minimum"
                autoCapitalize="none"
                spellCheck={false}
                aria-describedby="qr-alias-aide"
                className={CHAMP}
              />
              <p id="qr-alias-aide" className="mt-1 text-xs text-ink-soft [overflow-wrap:anywhere]">
                Adresse imprimée : {contenuImprime({ estDynamique: true, aliasCourt: alias || 'menu-terrasse', contenu: '' })}. Définitive après la création.
              </p>
            </div>
          )}

          {qrType === 'dynamique' && <ChampExpiration value={expiration} onChange={setExpiration} />}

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
  const etat = useQR(id);

  if (etat.isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-ink-soft">Chargement…</p>
      </div>
    );
  }

  if (!etat.qr) {
    return (
      <div className="rounded-control bg-danger-soft p-4 text-sm text-danger" role="alert">
        {etat.error || 'QR code introuvable.'}
      </div>
    );
  }

  // Monté une fois le QR chargé : les champs partent de ses vraies valeurs.
  return <QREditFields key={etat.qr.id} qr={etat.qr} error={etat.error} update={etat.update} toggleActive={etat.toggleActive} />;
}

function QREditFields({
  qr,
  error,
  update,
  toggleActive,
}: { qr: QRCode } & Pick<ReturnType<typeof useQR>, 'error' | 'update' | 'toggleActive'>) {
  const navigate = useNavigate();
  const { design, setDesignValue } = useQRForm(qr.typeContenu, qr.estDynamique ? 'dynamique' : 'statique', qr.parametres);
  const [designModifie, setDesignModifie] = useState(false);
  const [nom, setNom] = useState(qr.nom ?? '');
  const [contenu, setContenu] = useState(qr.contenu);
  const expirationInitiale = versChampDate(qr.dateExpiration);
  const [expiration, setExpiration] = useState(expirationInitiale);
  const [envoi, setEnvoi] = useState(false);

  const contenuModifiable = qr.estDynamique && !qr.idFiche;
  const estLien = qr.typeContenu === 'url' || qr.typeContenu === 'pdf';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Seuls les champs modifiés partent : le reste ne peut pas être écrasé.
    const input: QRCodeUpdateInput = {};
    if (nom.trim() !== (qr.nom ?? '')) input.nom = nom.trim() || null;
    if (contenuModifiable && contenu.trim() !== qr.contenu) {
      input.contenu = contenu.trim();
      input.typeContenu = qr.typeContenu;
    }
    if (expiration !== expirationInitiale) {
      input.dateExpiration = expiration ? new Date(expiration).toISOString() : null;
    }
    if (designModifie) input.parametres = design;

    setEnvoi(true);
    const result = await update(input);
    setEnvoi(false);
    if (result) navigate(`/dashboard/qr/${result.id}`);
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

          <ChampNom value={nom} onChange={setNom} />

          {contenuModifiable && (
            <div>
              <label htmlFor="qr-contenu" className="block text-sm font-medium text-ink">
                {estLien ? 'Destination' : 'Contenu'}
              </label>
              {estLien ? (
                <input
                  id="qr-contenu"
                  type="url"
                  required
                  value={contenu}
                  onChange={(e) => setContenu(e.target.value)}
                  className={CHAMP}
                />
              ) : (
                <textarea
                  id="qr-contenu"
                  required
                  rows={5}
                  value={contenu}
                  onChange={(e) => setContenu(e.target.value)}
                  className={CHAMP}
                />
              )}
              <p className="mt-1 text-xs text-ink-soft">
                Le changement s'applique dès le prochain scan, sans réimprimer.
              </p>
            </div>
          )}

          {qr.estDynamique && <ChampExpiration value={expiration} onChange={setExpiration} />}

          <div>
            <QRDesignPanel
              design={design}
              setDesignValue={(cle, valeur) => {
                setDesignModifie(true);
                setDesignValue(cle, valeur);
              }}
            />
          </div>
        </div>

        <div className="space-y-4 rounded-card bg-card p-6 border border-line">
          <h3 className="text-sm font-semibold text-ink">Aperçu</h3>
          <div className="flex justify-center">
            <QRPreview content={contenuImprime(qr)} design={design} size={260} />
          </div>

          <button type="submit" disabled={envoi} className="btn btn-primary w-full">
            {envoi ? 'Enregistrement…' : 'Enregistrer les modifications'}
          </button>
        </div>
      </div>
    </form>
  );
}
