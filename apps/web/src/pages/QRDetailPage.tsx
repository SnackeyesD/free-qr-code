import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import type { Fiche } from "@free-qr/shared-types";
import { QRPreview } from "@/components/QRPreview";
import { useQR } from "@/hooks/useQR";
import { contenuImprime } from "@/lib/qrPreview";
import { ficheApi, ficheErrorMessage } from "@/lib/ficheApi";

export default function QRDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { qr, isLoading, error, remove, downloadImage, toggleActive } =
    useQR(id);

  const [ficheLiee, setFicheLiee] = useState<Fiche | null>(null);
  const [ficheError, setFicheError] = useState<string | null>(null);
  const idFiche = qr?.idFiche;

  useEffect(() => {
    if (!idFiche) {
      setFicheLiee(null);
      setFicheError(null);
      return;
    }

    let cancelled = false;
    ficheApi
      .getById(idFiche)
      .then((data) => {
        if (!cancelled) setFicheLiee(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setFicheError(ficheErrorMessage(err, "Fiche liée introuvable"));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [idFiche]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-ink-soft">Chargement…</p>
      </div>
    );
  }

  if (error || !qr) {
    return (
      <div className="space-y-4">
        <div className="rounded-control bg-danger-soft p-4 text-sm text-danger">
          {error || "QR code introuvable."}
        </div>
        <Link
          to="/dashboard/qr"
          className="inline-flex rounded-control bg-paper-deep px-3 py-2 text-sm font-semibold text-ink hover:bg-line"
        >
          Retour à la liste
        </Link>
      </div>
    );
  }

  const handleDelete = async () => {
    if (!confirm("Supprimer définitivement ce QR code ?")) return;
    const ok = await remove();
    if (ok) navigate("/dashboard/qr");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-3xl font-semibold text-ink tracking-[-0.02em] [overflow-wrap:anywhere]">
            {qr.nom ?? "Détail du QR code"}
          </h2>
          <p className="mt-1 text-sm text-ink-soft">
            {qr.estDynamique ? "QR dynamique" : "QR statique"} •{" "}
            {qr.estActif ? (
              <span className="text-valid">Actif</span>
            ) : (
              <span className="text-danger">Inactif</span>
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void toggleActive()}
            className={`rounded-control px-3 py-2 text-sm font-semibold ${
              qr.estActif
                ? "bg-danger-soft text-danger hover:bg-danger/20"
                : "bg-valid-soft text-valid hover:bg-valid/20"
            }`}
          >
            {qr.estActif ? "Désactiver" : "Activer"}
          </button>
          <Link
            to={`/dashboard/qr/${qr.id}/edit`}
            className="rounded-control bg-paper-deep px-3 py-2 text-sm font-semibold text-ink hover:bg-line"
          >
            Modifier
          </Link>
          <Link
            to={`/dashboard/qr/${qr.id}/stats`}
            className="rounded-control bg-paper-deep px-3 py-2 text-sm font-semibold text-signal-deep hover:bg-line"
          >
            Statistiques
          </Link>
          {qr.estDynamique && (
            <Link
              to={`/dashboard/qr/${qr.id}/routage`}
              className="rounded-control bg-paper-deep px-3 py-2 text-sm font-semibold text-signal-deep hover:bg-line"
            >
              Routage
            </Link>
          )}
          <button
            type="button"
            onClick={() => void handleDelete()}
            className="rounded-control bg-danger-soft px-3 py-2 text-sm font-semibold text-danger hover:bg-danger/20"
          >
            Supprimer
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-card bg-card p-6 border border-line">
          <h3 className="text-sm font-semibold text-ink">Informations</h3>
          <dl className="mt-4 space-y-3">
            <div>
              <dt className="text-xs font-medium text-ink-soft">
                {qr.estDynamique ? "Destination" : "Contenu encodé"}
              </dt>
              <dd className="mt-1 break-all text-sm text-ink">
                {qr.contenu}
              </dd>
            </div>
            {qr.aliasCourt && (
              <div>
                <dt className="text-xs font-medium text-ink-soft">
                  Alias court
                </dt>
                <dd className="mt-1 text-sm text-ink">{qr.aliasCourt}</dd>
              </div>
            )}
            <div>
              <dt className="text-xs font-medium text-ink-soft">Scans total</dt>
              <dd className="mt-1 text-sm text-ink">
                {qr.nombreScansTotal}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-ink-soft">
                Date de création
              </dt>
              <dd className="mt-1 text-sm text-ink">
                {new Date(qr.dateCreation).toLocaleString("fr-FR")}
              </dd>
            </div>
            {qr.dateExpiration && (
              <div>
                <dt className="text-xs font-medium text-ink-soft">
                  {new Date(qr.dateExpiration) < new Date() ? "Expiré depuis le" : "Date d'expiration"}
                </dt>
                <dd className="mt-1 text-sm text-ink">
                  {new Date(qr.dateExpiration).toLocaleString("fr-FR")}
                </dd>
              </div>
            )}
          </dl>
        </div>

        <div className="rounded-card bg-card p-6 border border-line">
          <h3 className="text-sm font-semibold text-ink">QR code</h3>
          <div className="mt-4 flex justify-center">
            <QRPreview
              content={contenuImprime(qr)}
              design={qr.parametres}
              imageUrl={qr.urlImagePng ?? qr.urlImage}
              size={260}
            />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {(["png", "svg", "pdf"] as const).map((format) => (
              <button
                key={format}
                type="button"
                onClick={() => void downloadImage(format)}
                className="rounded-control bg-paper-deep px-3 py-2 text-xs font-semibold text-ink hover:bg-line"
              >
                Télécharger {format.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {qr.idFiche && (
        <div className="rounded-card bg-card p-6 border border-line">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-ink">Fiche liée</h3>
            <div className="flex flex-wrap gap-2">
              <Link
                to={`/dashboard/fiches/${qr.idFiche}/edit`}
                className="rounded-control bg-paper-deep px-3 py-2 text-xs font-semibold text-ink hover:bg-line"
              >
                Modifier la fiche
              </Link>
              {ficheLiee?.estActive && (
                <a
                  href={`/d/${qr.idFiche}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-control bg-paper-deep px-3 py-2 text-xs font-semibold text-ink hover:bg-line"
                >
                  Page publique
                </a>
              )}
            </div>
          </div>

          {ficheError ? (
            <p className="mt-3 text-sm text-danger">{ficheError}</p>
          ) : !ficheLiee ? (
            <p className="mt-3 text-sm text-ink-soft">Chargement…</p>
          ) : (
            <div className="mt-3">
              <p className="break-words text-sm font-medium text-ink">
                {ficheLiee.titre}
              </p>
              <p className="mt-1 text-xs text-ink-soft">
                {ficheLiee.estActive ? "Active" : "Archivée"} · révision{" "}
                {ficheLiee.version} · modifiée le{" "}
                {new Date(
                  ficheLiee.dateModification ?? ficheLiee.dateCreation,
                ).toLocaleDateString("fr-FR")}
              </p>
              {!ficheLiee.estActive && (
                <p className="mt-2 text-xs text-warn">
                  La fiche est archivée : la page publique renvoie « Fiche
                  indisponible ».
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
