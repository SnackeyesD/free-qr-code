import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { CheckList, ClosingCta, PageHero, PrimaryLink, SectionHeading } from '@/components/brand';
import { useLangue } from '@/i18n/langue';
import { FONCTIONNALITES } from '@/i18n/fonctionnalites';

export default function FeaturesPage() {
  const { user } = useAuth();
  const { langue, vers } = useLangue();
  const t = FONCTIONNALITES[langue];
  const dashboardTo = user ? '/dashboard' : '/register';

  return (
    <>
      <PageHero
        eyebrow={t.eyebrow}
        title={
          <>
            {t.titreAvant} <span className="sig sig-mark">{t.titreMot}</span> {t.titreApres}
          </>
        }
        intro={t.intro}
      >
        <PrimaryLink to={dashboardTo}>{t.cta}</PrimaryLink>
        <Link to={vers('/pricing')} className="text-link">
          {t.tarifs}
        </Link>
      </PageHero>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-6 lg:px-8 lg:py-28">
        <SectionHeading title={t.listeTitre} />
        <div className="mt-12 grid gap-x-12 sm:grid-cols-2">
          {t.liste.map((feature) => (
            <article key={feature.title} className="border-t border-line-strong py-8">
              <h3 className="font-display text-2xl font-semibold tracking-[-0.015em]">{feature.title}</h3>
              <p className="mt-2 max-w-prose leading-7 text-ink-soft">{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-paper-deep">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-6 lg:px-8 lg:py-24">
          <SectionHeading title={t.etapesTitre} />
          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {t.etapes.map((step) => (
              <li key={step.number} className="border-t-2 border-ink pt-5">
                <span aria-hidden="true" className="font-display text-5xl font-semibold leading-none text-signal">
                  {step.number}
                </span>
                <h3 className="mt-5 text-xl font-semibold">{step.title}</h3>
                <p className="mt-2 leading-7 text-ink-soft">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
          <SectionHeading
            title={t.engagementsTitre}
            intro={t.engagementsIntro}
          />
          <div className="panel p-7 sm:p-9">
            <CheckList items={t.engagements} />
          </div>
        </div>
      </section>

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
