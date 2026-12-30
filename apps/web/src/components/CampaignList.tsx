import { useMemo } from 'react';
import type { CampagneEmail, StatutCampagneEmail } from '@free-qr/shared-types';

interface CampaignListProps {
  campaigns: CampagneEmail[];
  onDelete?: (id: string) => void;
  onSend?: (id: string) => void;
  onCancel?: (id: string) => void;
  onDuplicate?: (campaign: CampagneEmail) => void;
}

const statusLabels: Record<StatutCampagneEmail, string> = {
  brouillon: 'Brouillon',
  programmee: 'Programmée',
  envoyee: 'Envoyée',
  annulee: 'Annulée',
};

const statusClasses: Record<StatutCampagneEmail, string> = {
  brouillon: 'bg-paper-deep text-ink',
  programmee: 'bg-ink text-signature',
  envoyee: 'bg-valid-soft text-valid',
  annulee: 'bg-danger-soft text-danger',
};

const cibleLabels: Record<string, string> = {
  tous: 'Tous',
  actifs: 'Actifs',
  inactifs: 'Inactifs',
  non_verifies: 'Non vérifiés',
  consentants: 'Consentants',
};

export function CampaignList({ campaigns, onDelete, onSend, onCancel, onDuplicate }: CampaignListProps) {
  if (campaigns.length === 0) {
    return (
      <div className="rounded-card border border-dashed border-line-strong bg-paper p-8 text-center">
        <p className="text-ink-soft">Aucune campagne pour le moment.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {campaigns.map((campaign) => (
        <CampaignCard
          key={campaign.id}
          campaign={campaign}
          onDelete={onDelete}
          onSend={onSend}
          onCancel={onCancel}
          onDuplicate={onDuplicate}
        />
      ))}
    </div>
  );
}

interface CampaignCardProps {
  campaign: CampagneEmail;
  onDelete?: (id: string) => void;
  onSend?: (id: string) => void;
  onCancel?: (id: string) => void;
  onDuplicate?: (campaign: CampagneEmail) => void;
}

function CampaignCard({ campaign, onDelete, onSend, onCancel, onDuplicate }: CampaignCardProps) {
  const ouvertureRate = useMemo(() => {
    if (!campaign.nombreOuvertures && !campaign.nombreClics) return null;
    return { ouvertures: campaign.nombreOuvertures, clics: campaign.nombreClics };
  }, [campaign]);

  return (
    <div className="rounded-card border border-line bg-card p-4 transition">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold text-ink">{campaign.nom}</h3>
          <p className="text-sm text-ink-soft">Sujet : {campaign.sujet}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            <span className={`inline-flex rounded-full px-2 py-0.5 font-medium ${statusClasses[campaign.statut]}`}>
              {statusLabels[campaign.statut]}
            </span>
            <span className="text-ink-soft">
              Cible : {cibleLabels[campaign.cible] ?? campaign.cible}
            </span>
            {campaign.dateEnvoi && (
              <span className="text-ink-soft">
                Envoi : {new Date(campaign.dateEnvoi).toLocaleString('fr-FR')}
              </span>
            )}
          </div>
          {ouvertureRate && (
            <div className="mt-2 flex gap-4 text-xs text-ink-soft">
              <span>Ouvertures : {ouvertureRate.ouvertures}</span>
              <span>Clics : {ouvertureRate.clics}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(campaign.statut === 'brouillon' || campaign.statut === 'programmee') && onSend && (
            <button
              type="button"
              onClick={() => onSend(campaign.id)}
              className="rounded-control bg-paper-deep px-2 py-1 text-xs font-medium text-signal-deep hover:bg-line"
            >
              {campaign.statut === 'programmee' ? 'Envoyer maintenant' : 'Envoyer'}
            </button>
          )}
          {campaign.statut === 'programmee' && onCancel && (
            <button
              type="button"
              onClick={() => onCancel(campaign.id)}
              className="rounded-control bg-warn-soft px-2 py-1 text-xs font-medium text-warn hover:bg-warn/20"
            >
              Annuler
            </button>
          )}
          {onDuplicate && (
            <button
              type="button"
              onClick={() => onDuplicate(campaign)}
              className="rounded-control bg-paper-deep px-2 py-1 text-xs font-medium text-ink hover:bg-line"
            >
              Dupliquer
            </button>
          )}
          <a
            href={`/admin/campaigns/${campaign.id}`}
            className="rounded-control bg-paper-deep px-2 py-1 text-xs font-medium text-ink hover:bg-line"
          >
            Détails
          </a>
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(campaign.id)}
              className="rounded-control px-2 py-1 text-xs font-medium text-danger hover:bg-danger-soft"
            >
              Supprimer
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
