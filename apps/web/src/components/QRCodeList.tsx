import { useMemo } from 'react';
import type { QRCode } from '@free-qr/shared-types';
import { Link } from 'react-router-dom';
import { buildPreviewUrl, contenuImprime } from '@/lib/qrPreview';
interface QRCodeCardProps {
  qr: QRCode;
  onDelete?: (id: string) => void;
}

export function QRCodeCard({ qr, onDelete }: QRCodeCardProps) {
  const imageUrl = useMemo(() => {
    if (qr.urlImage) return qr.urlImage;
    return buildPreviewUrl(contenuImprime(qr), qr.parametres, 200);
  }, [qr]);

  const typeLabel = qr.estDynamique ? 'Dynamique' : 'Statique';
  const typeClass = qr.estDynamique
    ? 'bg-ink text-signature'
    : 'bg-paper-deep text-ink';

  return (
    <div className="flex flex-col rounded-card border border-line bg-card p-4 transition">
      <div className="flex items-start gap-4">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt=""
            className="h-20 w-20 shrink-0 rounded-control border border-line bg-white object-contain p-1"
          />
        ) : (
          <div className="flex shrink-0 h-20 w-20 items-center justify-center rounded-control bg-paper-deep text-xs text-ink-soft">
            QR
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${typeClass}`}>
              {typeLabel}
            </span>
            <span className={`text-xs ${qr.estActif ? 'text-valid' : 'text-danger'}`}>
              {qr.estActif ? 'Actif' : 'Inactif'}
            </span>
          </div>
          <Link
            to={`/dashboard/qr/${qr.id}`}
            className="mt-1 block truncate text-sm font-semibold text-ink hover:text-ink"
          >
            {qr.nom || qr.aliasCourt || qr.contenu}
          </Link>
          <p className="mt-0.5 truncate text-xs text-ink-soft" title={qr.contenu}>
            {qr.contenu}
          </p>
          {qr.estDynamique ? (
           <div className="mt-2 text-xs text-ink-soft">
             {qr.nombreScansTotal} scan{qr.nombreScansTotal !== 1 ? 's' : ''}
           </div>
         ) : (
           <div className="mt-2 text-xs italic text-ink-soft">Suivi des scans non disponible en statique</div>
         )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
        <Link
          to={`/dashboard/qr/${qr.id}`}
          className="rounded-control px-2 py-1 text-xs font-medium text-ink hover:bg-paper-deep"
        >
          Détails
        </Link>
        <Link
          to={`/dashboard/qr/${qr.id}/stats`}
          className="rounded-control px-2 py-1 text-xs font-medium text-ink hover:bg-paper-deep"
        >
          Stats
        </Link>
        <Link
          to={`/dashboard/qr/${qr.id}/edit`}
          className="rounded-control px-2 py-1 text-xs font-medium text-ink hover:bg-paper-deep"
        >
          Modifier
        </Link>
        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(qr.id)}
            className="rounded-control px-2 py-1 text-xs font-medium text-danger hover:bg-danger-soft"
          >
            Supprimer
          </button>
        )}
      </div>
    </div>
  );
}

interface QRCodeListProps {
  qrcodes: QRCode[];
  onDelete?: (id: string) => void;
}

export function QRCodeList({ qrcodes, onDelete }: QRCodeListProps) {
  if (qrcodes.length === 0) {
    return (
      <div className="rounded-card border border-dashed border-line-strong bg-paper p-8 text-center">
        <p className="text-ink-soft">Aucun QR code pour le moment.</p>
        <Link
          to="/dashboard/qr/new"
          className="mt-4 inline-flex rounded-control bg-signal px-3 py-2 text-sm font-semibold text-white hover:bg-signal-deep"
        >
          Créer un QR code
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {qrcodes.map((qr) => (
        <QRCodeCard key={qr.id} qr={qr} onDelete={onDelete} />
      ))}
    </div>
  );
}
