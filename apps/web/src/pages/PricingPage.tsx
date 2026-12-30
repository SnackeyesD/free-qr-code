import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { ArrowIcon, CheckList, ClosingCta, PageHero, PrimaryLink, SectionHeading } from '@/components/brand';
import { useLangue } from '@/i18n/langue';
import { TARIFS } from '@/i18n/tarifs';
import { GITHUB_NEW_ISSUE_URL, GITHUB_URL } from '@/seo/metadata';

export default function PricingPage() {
  const { user } = useAuth();
  const { langue, vers } = useLangue();
  const t = TARIFS[langue];
  const dashboardTo = user ? '/dashboard' : '/register';

  return (
    <>
      <PageHero
        eyebrow={t.eyebrow}
        title={
          <>
            <span className="sig sig-mark">{t.titreMot}</span> {t.titreSuite}
          </>
        }
        intro={t.intro}
      >
        <PrimaryLink to={dashboardTo}>{t.cta}</PrimaryLink>
        <a href="#entreprises" className="text-link">
          {t.lienEntreprises}
        </a>
      </PageHero>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-5 lg:grid-cols-2">
          <article className="flex h-full flex-col rounded-card border border-ink bg-card p-7 sm:p-10">
            <p className="eyebrow">{t.public.eyebrow}</p>
            <h2 className="mt-4 font-display text-5xl font-semibold leading-none tracking-[-0.025em]">
              {t.public.titre}
            </h2>
            <p className="mb-7 mt-5 leading-7 text-ink-soft">
              {t.public.texte}
            </p>
            <CheckList items={t.public.inclus} />
            <div className="mt-auto pt-9">
              <PrimaryLink to={dashboardTo}>{t.cta}</PrimaryLink>
            </div>
          </article>

          <article
            id="entreprises"
            className="on-ink flex h-full scroll-mt-20 flex-col rounded-card p-7 sm:p-10"
          >
            <p className="eyebrow">{t.entreprises.eyebrow}</p>
            <h2 className="mt-4 font-display text-5xl font-semibold leading-none tracking-[-0.025em]">
              {t.entreprises.titre}
            </h2>
            <p className="mb-7 mt-5 leading-7 text-paper/80">
              {t.entreprises.texte}
            </p>
            <CheckList items={t.entreprises.questions} onInk />
            <div className="mt-auto flex flex-wrap items-center gap-x-7 gap-y-4 pt-9">
              <a
                href={`${GITHUB_NEW_ISSUE_URL}?title=${encodeURIComponent(t.entreprises.sujet)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                {t.entreprises.demander}
                <ArrowIcon />
              </a>
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="text-link">
                {t.entreprises.code}
              </a>
            </div>
          </article>
        </div>
      </section>

      <section className="border-t border-line bg-paper-deep">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:px-8">
          <SectionHeading title={t.faqTitre} />
          <div>
            <dl className="divide-y divide-line-strong border-y border-ink">
              {t.faq.map((faq) => (
                <div key={faq.q} className="py-6">
                  <dt className="text-lg font-semibold">{faq.q}</dt>
                  <dd className="mt-2 leading-7 text-ink-soft">{faq.a}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-8 text-ink-soft">
              {t.decouvrirAvant}{' '}
              <Link to={vers('/features')} className="font-semibold text-signal-deep underline underline-offset-4 hover:text-ink">
                {t.decouvrirLien}
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      <ClosingCta
        title={
          <>
            {t.fin.avant} <span className="sig">{t.fin.mot}</span>{t.fin.apres}
          </>
        }
        text={t.fin.texte}
        to={dashboardTo}
        label={t.cta}
      />
    </>
  );
}
