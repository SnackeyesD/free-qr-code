import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { ArrowIcon, CheckList, ClosingCta, PrimaryLink, SectionHeading } from '@/components/brand';
import { HeroShowcase } from '@/components/HeroShowcase';
import { useLangue } from '@/i18n/langue';
import { ACCUEIL } from '@/i18n/accueil';
import { useReveal } from '@/hooks/useReveal';
import { GITHUB_NEW_ISSUE_URL, GITHUB_URL } from '@/seo/metadata';

function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const { ref, visible } = useReveal<HTMLDivElement>();
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-500 ease-out ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  );
}

function CountUp({ to, suffix = '' }: { to: number; suffix?: string }) {
  const { ref, visible } = useReveal<HTMLSpanElement>();
  const [value, setValue] = useState(to);

  useEffect(() => {
    if (!visible) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(to);
      return;
    }
    setValue(0);
    const duration = 700;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      setValue(Math.round(to * (1 - Math.pow(1 - t, 3)))); // ease-out cubic
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible, to]);

  return (
    <span ref={ref}>
      {value}
      {suffix}
    </span>
  );
}

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="py-2">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full cursor-pointer items-center min-h-[44px] justify-between gap-4 py-3 text-left text-lg font-semibold transition-colors hover:text-signal-deep"
      >
        {q}
        <span
          aria-hidden="true"
          className={`font-data text-xl font-medium text-signal-deep motion-safe:transition-transform motion-safe:duration-300 ${
            open ? 'rotate-45' : ''
          }`}
        >
          +
        </span>
      </button>
      <div
        className={`grid motion-safe:transition-all motion-safe:duration-300 motion-safe:ease-out ${
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <p className="pb-4 pr-8 leading-7 text-ink-soft">{a}</p>
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const { user } = useAuth();
  const { langue, vers } = useLangue();
  const t = ACCUEIL[langue];
  const dashboardTo = user ? '/dashboard' : '/register';

  return (
    <>
      {/* Hero — above the fold : bénéfice + CTA sans scroll */}
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="waves waves-fade opacity-[0.16]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-12 sm:px-6 sm:pt-20 lg:grid-cols-[1.12fr_0.88fr] lg:gap-16 lg:px-8 lg:pb-24">
          <div>
            <p className="eyebrow motion-safe:animate-fade-up">{t.heroEyebrow}</p>
            <h1 className="mt-5 font-display text-[clamp(2.35rem,5vw,4.1rem)] font-semibold leading-[1.04] tracking-[-0.03em]">
              {t.heroTitre}{' '}
              <span className="sig sig-mark">{t.heroMot}</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-ink-soft motion-safe:animate-fade-up motion-safe:[animation-delay:120ms]">
              {t.heroTexte}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4 motion-safe:animate-fade-up motion-safe:[animation-delay:200ms]">
              {user ? (
                <PrimaryLink to="/dashboard">{t.tableauDeBord}</PrimaryLink>
              ) : (
                <>
                  <PrimaryLink to="/register">{t.cta}</PrimaryLink>
                  <a href="#comment-ca-marche" className="text-link">
                    {t.voirComment}
                  </a>
                </>
              )}
            </div>
            <p className="mt-6 text-sm text-ink-soft motion-safe:animate-fade-up motion-safe:[animation-delay:280ms]">
              {t.rassurance}
            </p>
          </div>
          {/* Pas de fade d'entrée sur la carte : l'img QR reste le LCP */}
          <div className="mx-auto w-full max-w-sm lg:mx-0 lg:justify-self-end">
            <HeroShowcase />
          </div>
        </div>
      </section>

      {/* Bandeau réassurance — factuel uniquement */}
      <section aria-label={t.garantiesLabel} className="border-y border-line bg-paper-deep">
        <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-7 px-5 py-8 sm:px-6 md:grid-cols-4 lg:px-8">
          {t.garanties.map((g) => (
            <div key={g.def}>
              <dt className="font-display text-xl font-semibold tracking-[-0.01em]">
                {g.count !== undefined ? <CountUp to={g.count} suffix={g.suffix} /> : g.term}
              </dt>
              <dd className="mt-1 text-sm text-ink-soft">{g.def}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Bénéfices — grille asymétrique */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-6 lg:px-8 lg:py-28">
        <SectionHeading title={t.beneficesTitre} />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {t.benefices.map((b, i) => (
            <Reveal key={b.title} delay={i * 75} className={b.large || i === t.benefices.length - 1 ? 'md:col-span-2' : ''}>
              {b.large ? (
                <article className="on-ink relative h-full overflow-hidden rounded-card p-8 sm:p-10">
                  <div aria-hidden="true" className="waves waves-fade opacity-[0.16]" />
                  <div className="relative">
                    <h3 className="max-w-md font-display text-3xl font-semibold leading-[1.1] tracking-[-0.02em]">{b.title}</h3>
                    <p className="mt-4 max-w-lg leading-7 text-paper/80">{b.text}</p>
                    <Link to={dashboardTo} className="text-link mt-6">
                      {t.cta} <ArrowIcon />
                    </Link>
                  </div>
                </article>
              ) : (
                <article className="panel h-full p-8">
                  <h3 className="font-display text-2xl font-semibold leading-tight tracking-[-0.015em]">{b.title}</h3>
                  <p className="mt-3 leading-7 text-ink-soft">{b.text}</p>
                </article>
              )}
            </Reveal>
          ))}
        </div>
      </section>

      {/* Comment ça marche */}
      <section id="comment-ca-marche" className="scroll-mt-16 border-y border-line bg-paper-deep">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-6 lg:px-8 lg:py-24">
          <SectionHeading title={t.etapesTitre} />
          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {t.etapes.map((s, i) => (
              <li key={s.n}>
                <Reveal delay={i * 100} className="border-t-2 border-ink pt-5">
                  <span aria-hidden="true" className="font-display text-5xl font-semibold leading-none text-signal">
                    {s.n}
                  </span>
                  <h3 className="mt-5 text-xl font-semibold">{s.title}</h3>
                  <p className="mt-2 leading-7 text-ink-soft">{s.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Statique vs dynamique — le différenciateur honnête */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-6 lg:px-8 lg:py-28">
        <SectionHeading
          title={t.choixTitre}
          intro={t.choixIntro}
        />
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          <Reveal>
            <article className="panel h-full p-8 sm:p-10">
              <h3 className="font-display text-3xl font-semibold tracking-[-0.02em]">{t.statique.titre}</h3>
              <p className="mb-7 mt-2 text-ink-soft">{t.statique.texte}</p>
              <CheckList items={t.statique.points} />
            </article>
          </Reveal>
          <Reveal delay={100}>
            <article className="h-full rounded-card border-2 border-ink bg-card p-8 sm:p-10">
              <h3 className="flex flex-wrap items-center gap-3 font-display text-3xl font-semibold tracking-[-0.02em]">
                {t.dynamique.titre} <span className="tag tracking-normal">{t.dynamique.badge}</span>
              </h3>
              <p className="mb-7 mt-2 text-ink-soft">{t.dynamique.texte}</p>
              <CheckList items={t.dynamique.points} />
            </article>
          </Reveal>
        </div>
      </section>

      {/* Cas d'usage concrets */}
      <section className="border-y border-line bg-paper-deep">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-6 lg:px-8 lg:py-24">
          <SectionHeading title={t.usagesTitre} />
          <div className="mt-12 grid gap-x-8 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
            {t.usages.map((u, i) => (
              <Reveal key={u.title} delay={i * 60}>
                <article className="border-t border-ink pt-5">
                  <h3 className="font-display text-2xl font-semibold tracking-[-0.015em]">{u.title}</h3>
                  <p className="mt-2 leading-7 text-ink-soft">{u.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
          <div className="mt-12">
            <PrimaryLink to={dashboardTo}>{t.cta}</PrimaryLink>
          </div>
        </div>
      </section>

      {/* FAQ — les vraies objections */}
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:px-8 lg:py-28">
        <SectionHeading title={t.faqTitre} />
        <Reveal>
          <div className="divide-y divide-line-strong border-y border-ink">
            {t.faq.map((f) => (
              <FaqItem key={f.q} q={f.q} a={f.a} />
            ))}
          </div>
        </Reveal>
      </section>

      {/* Entreprises et projet open source */}
      <section className="border-t border-line bg-paper-deep">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <div>
            <p className="eyebrow">{t.entreprises.eyebrow}</p>
            <h2 className="mt-4 text-balance font-display text-3xl font-semibold leading-[1.1] tracking-[-0.02em]">
              {t.entreprises.titre}
            </h2>
            <p className="mt-4 leading-7 text-ink-soft">
              {t.entreprises.texte}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-2">
              <a
                href={`${GITHUB_NEW_ISSUE_URL}?title=${encodeURIComponent(t.entreprises.sujet)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link"
              >
                {t.entreprises.demander}
                <ArrowIcon />
              </a>
              <Link to={vers('/pricing#entreprises')} className="text-link">
                {t.entreprises.tarifs}
              </Link>
            </div>
          </div>
          <div className="border-t border-line-strong pt-12 lg:border-l lg:border-t-0 lg:pl-16 lg:pt-0">
            <p className="eyebrow">{t.openSource.eyebrow}</p>
            <h2 className="mt-4 text-balance font-display text-3xl font-semibold leading-[1.1] tracking-[-0.02em]">
              {t.openSource.titre}
            </h2>
            <p className="mt-4 leading-7 text-ink-soft">
              {t.openSource.texte}
            </p>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="text-link mt-6">
              {t.openSource.lien} <ArrowIcon />
            </a>
          </div>
        </div>
      </section>

      {/* CTA final — même libellé, même destination */}
      <ClosingCta
        title={
          <>
            {t.fin.avant} <span className="sig">{t.fin.mot}</span> {t.fin.apres}
          </>
        }
        text={t.fin.texte}
        to={dashboardTo}
        label={t.cta}
      />
    </>
  );
}
