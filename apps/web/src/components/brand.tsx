import { Link } from 'react-router-dom';

export function ArrowIcon({ className = 'h-4 w-4 shrink-0' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
      <path d="M2.5 8h11M10 4.5 13.5 8 10 11.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CheckIcon({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <path d="m4 10.5 4 4 8-9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CheckList({ items, onInk = false }: { items: string[]; onInk?: boolean }) {
  return (
    <ul className="space-y-3 leading-7">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <CheckIcon className={`mt-1 h-5 w-5 shrink-0 ${onInk ? 'text-signature' : 'text-signal-deep'}`} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** Action principale. L'ombre passe en lime dans un parent `.on-ink`. */
export function PrimaryLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link to={to} className="btn btn-primary">
      {children}
      <ArrowIcon />
    </Link>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  intro?: string;
}) {
  return (
    <div className="max-w-3xl">
      {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
      <h2 className="text-balance font-display text-3xl font-semibold leading-[1.08] tracking-[-0.02em] sm:text-[2.6rem]">
        {title}
      </h2>
      {intro && <p className="mt-5 max-w-2xl text-lg leading-8 text-ink-soft">{intro}</p>}
    </div>
  );
}

/** En-tête des pages publiques secondaires (tarifs, fonctionnalités). */
export function PageHero({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: React.ReactNode;
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div aria-hidden="true" className="waves waves-fade opacity-[0.16]" />
      <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-6 sm:py-24 lg:px-8">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-5 max-w-4xl text-balance font-display text-[clamp(2.35rem,5.2vw,4rem)] font-semibold leading-[1.03] tracking-[-0.028em]">
          {title}
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-ink-soft">{intro}</p>
        <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">{children}</div>
      </div>
    </section>
  );
}

/** Dernier appel à l'action, sur encre. */
export function ClosingCta({
  title,
  text,
  to,
  label,
}: {
  title: React.ReactNode;
  text: string;
  to: string;
  label: string;
}) {
  return (
    <section className="on-ink relative overflow-hidden">
      <div aria-hidden="true" className="waves waves-fade opacity-[0.2]" />
      <div className="relative mx-auto grid max-w-7xl items-end gap-10 px-5 py-20 sm:px-6 lg:grid-cols-[1fr_auto] lg:px-8 lg:py-24">
        <div>
          <h2 className="max-w-3xl text-balance font-display text-[clamp(2rem,4.4vw,3.4rem)] font-semibold leading-[1.06] tracking-[-0.025em]">
            {title}
          </h2>
          <p className="mt-5 max-w-xl text-lg leading-8 text-paper/75">{text}</p>
        </div>
        <div className="lg:pb-2">
          <PrimaryLink to={to}>{label}</PrimaryLink>
        </div>
      </div>
    </section>
  );
}
