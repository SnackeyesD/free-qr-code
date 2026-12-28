import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { ArrowIcon, CheckList, ClosingCta, PrimaryLink, SectionHeading } from '@/components/brand';
import { HeroShowcase } from '@/components/HeroShowcase';
import { useReveal } from '@/hooks/useReveal';
import { GITHUB_NEW_ISSUE_URL, GITHUB_URL } from '@/seo/metadata';

const PRIMARY_CTA = 'Créer mon premier QR';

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

const BENEFITS = [
  {
    title: 'Changez la destination sans réimprimer',
    text: 'QR dynamiques avec alias court : la carte, le menu ou l’affiche restent en place, vous modifiez le lien derrière, en un clic.',
    large: true,
  },
  {
    title: 'À vos couleurs, avec votre logo',
    text: 'Couleurs, fond, taille, niveau de correction, cadre : chaque QR respecte votre charte.',
    large: false,
  },
  {
    title: 'Sachez qui scanne, quand',
    text: 'Nombre de scans total et détaillé par QR, directement dans le tableau de bord.',
    large: false,
  },
  {
    title: 'Branchez vos outils via l’API',
    text: 'Clés API à permissions fines pour créer et gérer vos QR depuis vos propres systèmes.',
    large: false,
  },
];

const STEPS = [
  {
    n: '1',
    title: 'Choisissez le contenu',
    text: 'Lien, texte, email, téléphone, SMS, Wi-Fi, vCard, position ou PDF : 9 formats pris en charge.',
  },
  {
    n: '2',
    title: 'Personnalisez le visuel',
    text: 'Couleurs, logo, taille. L’aperçu en direct montre exactement ce qui sera imprimé.',
  },
  {
    n: '3',
    title: 'Partagez et suivez',
    text: 'Téléchargez en PNG, SVG ou PDF, diffusez, puis mesurez les scans en temps réel.',
  },
];

const USE_CASES = [
  { title: 'Restaurants', text: 'Menu sur table, modifiable à chaque changement de carte.' },
  { title: 'Événements', text: 'Billetterie, programme, plan d’accès sur un seul QR.' },
  { title: 'Cartes de visite', text: 'vCard scannable : vos coordonnées dans le téléphone en 2 secondes.' },
  { title: 'Accueil visiteurs', text: 'Wi-Fi invités sans dicter un mot de passe de 24 caractères.' },
];

const GUARANTEES: { term?: string; count?: number; suffix?: string; def: string }[] = [
  { term: 'Gratuit', def: 'sans carte bancaire' },
  { count: 9, suffix: ' formats', def: 'lien, Wi-Fi, vCard, PDF…' },
  { term: 'Suivi réel', def: 'scans mesurés par QR' },
  { term: 'Données protégées', def: 'IP anonymisées, RGPD' },
];

const FAQS = [
  {
    q: 'C’est vraiment gratuit ?',
    a: 'Oui. La création de QR codes statiques et dynamiques, la personnalisation et les statistiques sont gratuites, sans carte bancaire.',
  },
  {
    q: 'Quelle différence entre QR statique et dynamique ?',
    a: 'Le statique fige le contenu dans le QR lui-même : pour changer la destination, il faut le réimprimer. Le dynamique pointe vers un alias court que vous pouvez rediriger à tout moment, et il mesure les scans.',
  },
  {
    q: 'Quels formats d’export ?',
    a: 'PNG pour le web et le print courant, SVG pour un rendu vectoriel net à toute taille, PDF pour l’impression professionnelle.',
  },
  {
    q: 'Que deviennent mes données de scans ?',
    a: 'Elles servent uniquement à vos statistiques. Les adresses IP sont anonymisées avant stockage, et vous pouvez exporter ou supprimer vos données.',
  },
  {
    q: 'Puis-je créer des QR depuis mes propres outils ?',
    a: 'Oui, avec les clés API : permissions fines par usage (lecture, création, suppression, stats) et révocation en un clic.',
  },
  {
    q: 'Y a-t-il des modèles prêts à l’emploi ?',
    a: 'Oui. Une galerie de modèles publics est disponible dans le tableau de bord pour les personnes ayant créé un compte : chaque modèle préremplit le type de contenu et le style du QR, sans fournir le contenu à votre place.',
  },
  {
    q: 'Et pour les entreprises ?',
    a: 'Le service reste gratuit pour le grand public. Pour les entreprises, nous proposons un entretien dédié afin de comprendre les usages, le volume et les besoins d’intégration. L’échange se fait via GitHub.',
  },
];

export default function LandingPage() {
  const { user } = useAuth();
  const dashboardTo = user ? '/dashboard' : '/register';

  return (
    <>
      {/* Hero — above the fold : bénéfice + CTA sans scroll */}
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="waves waves-fade opacity-[0.16]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-12 sm:px-6 sm:pt-20 lg:grid-cols-[1.12fr_0.88fr] lg:gap-16 lg:px-8 lg:pb-24">
          <div>
            <p className="eyebrow motion-safe:animate-fade-up">QR codes statiques &amp; dynamiques</p>
            <h1 className="mt-5 font-display text-[clamp(2.35rem,5vw,4.1rem)] font-semibold leading-[1.04] tracking-[-0.03em]">
              Générateur de QR code gratuit : changez la destination sans{' '}
              <span className="sig sig-mark">réimprimer</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-ink-soft motion-safe:animate-fade-up motion-safe:[animation-delay:120ms]">
              Créez des QR codes à vos couleurs, modifiez leur cible à tout moment
              et mesurez chaque scan. Gratuit, en quelques clics.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4 motion-safe:animate-fade-up motion-safe:[animation-delay:200ms]">
              {user ? (
                <PrimaryLink to="/dashboard">Aller au tableau de bord</PrimaryLink>
              ) : (
                <>
                  <PrimaryLink to="/register">{PRIMARY_CTA}</PrimaryLink>
                  <a href="#comment-ca-marche" className="text-link">
                    Voir comment ça marche
                  </a>
                </>
              )}
            </div>
            <p className="mt-6 text-sm text-ink-soft motion-safe:animate-fade-up motion-safe:[animation-delay:280ms]">
              Gratuit · Sans carte bancaire · PNG, SVG, PDF
            </p>
          </div>
          {/* Pas de fade d'entrée sur la carte : l'img QR reste le LCP */}
          <div className="mx-auto w-full max-w-sm lg:mx-0 lg:justify-self-end">
            <HeroShowcase />
          </div>
        </div>
      </section>

      {/* Bandeau réassurance — factuel uniquement */}
      <section aria-label="Garanties" className="border-y border-line bg-paper-deep">
        <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-7 px-5 py-8 sm:px-6 md:grid-cols-4 lg:px-8">
          {GUARANTEES.map((g) => (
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
        <SectionHeading title="Des QR codes qui continuent de travailler après impression" />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {BENEFITS.map((b, i) => (
            <Reveal key={b.title} delay={i * 75} className={b.large || i === BENEFITS.length - 1 ? 'md:col-span-2' : ''}>
              {b.large ? (
                <article className="on-ink relative h-full overflow-hidden rounded-card p-8 sm:p-10">
                  <div aria-hidden="true" className="waves waves-fade opacity-[0.16]" />
                  <div className="relative">
                    <h3 className="max-w-md font-display text-3xl font-semibold leading-[1.1] tracking-[-0.02em]">{b.title}</h3>
                    <p className="mt-4 max-w-lg leading-7 text-paper/80">{b.text}</p>
                    <Link to={dashboardTo} className="text-link mt-6">
                      {PRIMARY_CTA} <ArrowIcon />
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
          <SectionHeading title="Trois étapes, pas de compte à rebours" />
          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map((s, i) => (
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
          title="Statique ou dynamique ?"
          intro="Les deux sont gratuits. Le bon choix dépend de ce qui peut changer après impression."
        />
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          <Reveal>
            <article className="panel h-full p-8 sm:p-10">
              <h3 className="font-display text-3xl font-semibold tracking-[-0.02em]">Statique</h3>
              <p className="mb-7 mt-2 text-ink-soft">Le contenu est gravé dans le QR.</p>
              <CheckList items={['Contenu simple et définitif', 'Fonctionne sans serveur ni suivi', 'Idéal : Wi-Fi invités, vCard, lien permanent']} />
            </article>
          </Reveal>
          <Reveal delay={100}>
            <article className="h-full rounded-card border-2 border-ink bg-card p-8 sm:p-10">
              <h3 className="flex flex-wrap items-center gap-3 font-display text-3xl font-semibold tracking-[-0.02em]">
                Dynamique <span className="tag tracking-normal">Recommandé</span>
              </h3>
              <p className="mb-7 mt-2 text-ink-soft">Le QR pointe vers un alias que vous pilotez.</p>
              <CheckList items={['Destination modifiable sans réimprimer', 'Statistiques de scans par QR', 'Idéal : menus, campagnes, affiches, événements']} />
            </article>
          </Reveal>
        </div>
      </section>

      {/* Cas d'usage concrets */}
      <section className="border-y border-line bg-paper-deep">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-6 lg:px-8 lg:py-24">
          <SectionHeading title="Là où un QR change la donne" />
          <div className="mt-12 grid gap-x-8 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
            {USE_CASES.map((u, i) => (
              <Reveal key={u.title} delay={i * 60}>
                <article className="border-t border-ink pt-5">
                  <h3 className="font-display text-2xl font-semibold tracking-[-0.015em]">{u.title}</h3>
                  <p className="mt-2 leading-7 text-ink-soft">{u.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
          <div className="mt-12">
            <PrimaryLink to={dashboardTo}>{PRIMARY_CTA}</PrimaryLink>
          </div>
        </div>
      </section>

      {/* FAQ — les vraies objections */}
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:px-8 lg:py-28">
        <SectionHeading title="Ce que l’on nous demande avant de se lancer" />
        <Reveal>
          <div className="divide-y divide-line-strong border-y border-ink">
            {FAQS.map((f) => (
              <FaqItem key={f.q} q={f.q} a={f.a} />
            ))}
          </div>
        </Reveal>
      </section>

      {/* Entreprises et projet open source */}
      <section className="border-t border-line bg-paper-deep">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <div>
            <p className="eyebrow">Entreprises</p>
            <h2 className="mt-4 text-balance font-display text-3xl font-semibold leading-[1.1] tracking-[-0.02em]">
              Un usage professionnel mérite un entretien
            </h2>
            <p className="mt-4 leading-7 text-ink-soft">
              Free QR Code reste gratuit pour le grand public. Pour les
              entreprises, chaque besoin mérite un échange : volume,
              intégration, organisation ou accompagnement. Prenons le temps
              d’un entretien pour y voir clair.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-2">
              <a
                href={`${GITHUB_NEW_ISSUE_URL}?title=${encodeURIComponent('Demande d’entretien entreprise')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link"
              >
                Demander un entretien
                <ArrowIcon />
              </a>
              <Link to="/pricing#entreprises" className="text-link">
                Voir la page Tarifs
              </Link>
            </div>
          </div>
          <div className="border-t border-line-strong pt-12 lg:border-l lg:border-t-0 lg:pl-16 lg:pt-0">
            <p className="eyebrow">Open source</p>
            <h2 className="mt-4 text-balance font-display text-3xl font-semibold leading-[1.1] tracking-[-0.02em]">
              Le code est ouvert, les idées aussi
            </h2>
            <p className="mt-4 leading-7 text-ink-soft">
              Free QR Code est publié sous licence MIT. Consultez le code,
              proposez une amélioration ou soutenez le projet sur GitHub.
            </p>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="text-link mt-6">
              Voir le projet sur GitHub <ArrowIcon />
            </a>
          </div>
        </div>
      </section>

      {/* CTA final — même libellé, même destination */}
      <ClosingCta
        title={
          <>
            Créez un QR qui restera <span className="sig">valable</span> même quand vos infos changeront
          </>
        }
        text="Compte gratuit, premier QR en moins de deux minutes."
        to={dashboardTo}
        label={PRIMARY_CTA}
      />
    </>
  );
}
