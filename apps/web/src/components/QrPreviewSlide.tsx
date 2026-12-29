import { useState } from 'react';
import { useLangue } from '@/i18n/langue';

export function QrPreviewSlide({
  src,
  alt,
  beam = false,
}: {
  src: string;
  alt: string;
  beam?: boolean;
}) {
  const { langue } = useLangue();
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative mt-4 aspect-square overflow-hidden rounded-control bg-white ring-1 ring-line">
      {!failed ? (
        <img
          src={src}
          alt={alt}
          width={320}
          height={320}
          className="absolute inset-0 h-full w-full"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="flex h-full items-center justify-center bg-paper p-8 text-center text-sm text-ink-soft">
          {langue === 'fr'
            ? 'Aperçu indisponible hors connexion — vos QR restent accessibles dans le tableau de bord.'
            : 'Preview unavailable offline. Your QR codes are still in your dashboard.'}
        </div>
      )}
      {!failed && beam && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-transparent via-signal-bright/25 to-transparent motion-safe:animate-scan"
        />
      )}
    </div>
  );
}
