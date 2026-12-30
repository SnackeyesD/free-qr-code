import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import type { ModeleQR, TypeContenuQR } from '@free-qr/shared-types';
import { buildTemplatePreviewUrl } from '@/lib/qrPreview';


interface TemplateListProps {
  templates: ModeleQR[];
  onDelete?: (id: string) => void;
}

const typeLabels: Record<TypeContenuQR, string> = {
  url: 'URL',
  texte: 'Texte',
  email: 'Email',
  telephone: 'Téléphone',
  sms: 'SMS',
  wifi: 'Wi-Fi',
  vcard: 'vCard',
  geo: 'Géo',
  pdf: 'PDF',
};

export function TemplateList({ templates, onDelete }: TemplateListProps) {
  if (templates.length === 0) {
    return (
      <div className="rounded-card border border-dashed border-line-strong bg-paper p-8 text-center">
        <p className="text-ink-soft">Aucun modèle pour le moment.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {templates.map((template) => (
        <TemplateCard key={template.id} template={template} onDelete={onDelete} />
      ))}
    </div>
  );
}

interface TemplateCardProps {
  template: ModeleQR;
  onDelete?: (id: string) => void;
}

function TemplateCard({ template, onDelete }: TemplateCardProps) {
  const previewUrl = useMemo(() => {
    return buildTemplatePreviewUrl(template, template.parametresParDefaut?.taille ?? 300);
  }, [template]);

  return (
    <div className="flex flex-col rounded-card border border-line bg-card p-4 transition">
      <div className="mb-3 flex items-center justify-center">
        {previewUrl ? (
          <img
          src={previewUrl}
          alt={`Aperçu de ${template.nom}`}
          className="h-24 w-24 rounded-control border border-line bg-white object-contain p-1"
        />
        ) : (
         <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-control bg-paper-deep text-xs text-ink-soft">
           QR
         </div>
       ) }
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <h3 className="truncate text-base font-semibold text-ink">{template.nom}</h3>
          <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${template.estPublic ? 'bg-valid-soft text-valid' : 'bg-paper-deep text-ink'}`}>
            {template.estPublic ? 'Public' : 'Privé'}
          </span>
        </div>
        {template.description && <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{template.description}</p>}
        <p className="mt-2 text-xs text-ink-soft">
          Type : {typeLabels[template.typeContenu] ?? template.typeContenu}
        </p>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
        <Link
          to={`/admin/templates?edit=${template.id}`}
          className="rounded-control bg-paper-deep px-2 py-1 text-xs font-medium text-ink hover:bg-line"
        >
          Modifier
        </Link>
        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(template.id)}
            className="rounded-control px-2 py-1 text-xs font-medium text-danger hover:bg-danger-soft"
          >
            Supprimer
          </button>
        )}
      </div>
    </div>
  );
}
