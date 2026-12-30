import { Link, useSearchParams } from 'react-router-dom';
import { QRCreateForm } from '@/components/QRForm';
import { usePublicTemplate } from '@/hooks/usePublicTemplates';
import { QR_CONTENT_OPTIONS } from '@/lib/qrForm';

export default function QRCreatePage() {
  const [searchParams] = useSearchParams();
  const modeleId = searchParams.get('modele') ?? undefined;
  const { template, isLoading, error } = usePublicTemplate(modeleId);
  const typeLabel = template
    ? QR_CONTENT_OPTIONS.find((option) => option.value === template.typeContenu)
        ?.label ?? template.typeContenu
    : null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl font-semibold text-ink tracking-[-0.02em]">Créer un QR code</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Choisissez le type de contenu, personnalisez le design et prévisualisez avant de créer.
        </p>
      </div>

      {modeleId && isLoading ? (
        <div className="flex items-center justify-center rounded-card bg-card py-12 border border-line" role="status">
          <p className="text-ink-soft">Chargement du modèle…</p>
        </div>
      ) : (
        <>
          {template && (
            <div className="flex flex-wrap items-start justify-between gap-3 rounded-control border border-ink bg-paper-deep p-3 text-sm text-ink">
              <div>
                <p>
                  Modèle <strong>{template.nom}</strong> appliqué : type{' '}
                  <strong>{typeLabel}</strong> et design préremplis.
                </p>
                <p className="mt-1 text-ink">
                  Le contenu reste à saisir. Vous pouvez modifier le design et le
                  type avant de créer.
                </p>
              </div>
              <Link
                to="/dashboard/qr/new"
                className="shrink-0 rounded-control bg-card px-2.5 py-1.5 text-xs font-semibold text-signal-deep hover:bg-line"
              >
                Retirer le modèle
              </Link>
            </div>
          )}

          {modeleId && !isLoading && error && (
            <div className="rounded-control bg-warn-soft p-3 text-sm text-warn" role="alert">
              Ce modèle public est introuvable ou n&apos;est plus disponible. Le
              formulaire reste utilisable avec les valeurs par défaut.
            </div>
          )}

          <QRCreateForm
            key={template?.id ?? 'sans-modele'}
            template={template}
          />
        </>
      )}
    </div>
  );
}
