import { QREditForm } from '@/components/QRForm';

export default function QREditPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl font-semibold text-ink tracking-[-0.02em]">Modifier le QR code</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Modifiez le design et les paramètres du QR code. Le contenu d'un QR statique ne peut pas être modifié.
        </p>
      </div>

      <QREditForm />
    </div>
  );
}
