import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { ArrowIcon, CheckList, ClosingCta, PageHero, PrimaryLink, SectionHeading } from '@/components/brand';
import { GITHUB_NEW_ISSUE_URL, GITHUB_URL } from '@/seo/metadata';

const PRIMARY_CTA = 'Créer mon premier QR';

const PUBLIC_INCLUDED = [
  'QR codes statiques et dynamiques',
  '9 formats : lien, texte, email, téléphone, SMS, Wi-Fi, vCard, position et PDF',
  'Personnalisation : couleurs, logo, cadre et niveau de correction',
  'Exports PNG, SVG et PDF',
  'Statistiques de scans',
  'Fiches publiques et cartes de visite',
  'Clés API à permissions fines',
  'Galerie de modèles publics, réservée aux titulaires d’un compte',
];

const BUSINESS_QUESTIONS = [
  'Quels usages et quels volumes de QR codes prévoyez-vous ?',
  'Faut-il intégrer la création ou le suivi à vos outils existants ?',
  'Qui gère les contenus et les modifications de destination ?',
  'Quel accompagnement ou quelle organisation vous serait utile ?',
];

const FAQS = [
  {
    q: 'Free QR Code est-il vraiment gratuit ?',
    a: 'Oui. Le service est gratuit pour le grand public, sans carte bancaire : création, personnalisation, suivi des scans et fonctionnalités actuelles sont accessibles librement.',
  },
  {
    q: 'Faut-il créer un compte ?',
    a: 'Oui, un compte gratuit permet d’accéder au tableau de bord, de créer et gérer vos QR codes et d’utiliser la galerie de modèles publics.',
  },
  {
    q: 'Les modèles publics sont-ils accessibles sans compte ?',
    a: 'Non. La galerie de modèles publics est réservée aux personnes ayant déjà un compte sur la solution. Chaque modèle préremplit le type de contenu et le style du QR.',
  },
  {
    q: 'Pourquoi un entretien pour les entreprises ?',
    a: 'Parce qu’un usage professionnel soulève souvent des questions de volume, d’intégration, d’organisation ou d’accompagnement. Un entretien permet de comprendre le besoin et d’y répondre précisément, sans promesse générique.',
  },
  {
    q: 'Comment demander un entretien ou contribuer au projet ?',
    a: 'Le projet est open source sur GitHub. Vous pouvez y ouvrir un échange pour une demande d’entretien, proposer une amélioration ou soutenir le projet.',
  },
];

export default function PricingPage() {
  const { user } = useAuth();
  const dashboardTo = user ? '/dashboard' : '/register';

  return (
    <>
      <PageHero
        eyebrow="Tarifs"
        title={
          <>
            <span className="sig sig-mark">Gratuit</span> pour le grand public, un entretien pour les entreprises
          </>
        }
        intro="Créez, personnalisez et suivez vos QR codes sans carte bancaire. Pour un usage professionnel, prenons le temps d’un échange dédié."
      >
        <PrimaryLink to={dashboardTo}>{PRIMARY_CTA}</PrimaryLink>
        <a href="#entreprises" className="text-link">
          Entreprises : demander un entretien
        </a>
      </PageHero>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-5 lg:grid-cols-2">
          <article className="flex h-full flex-col rounded-card border border-ink bg-card p-7 sm:p-10">
            <p className="eyebrow">Grand public</p>
            <h2 className="mt-4 font-display text-5xl font-semibold leading-none tracking-[-0.025em]">
              Gratuit
            </h2>
            <p className="mb-7 mt-5 leading-7 text-ink-soft">
              Toutes les fonctionnalités actuelles sont accessibles gratuitement
              pour le grand public, sans carte bancaire et sans engagement.
            </p>
            <CheckList items={PUBLIC_INCLUDED} />
            <div className="mt-auto pt-9">
              <PrimaryLink to={dashboardTo}>{PRIMARY_CTA}</PrimaryLink>
            </div>
          </article>

          <article
            id="entreprises"
            className="on-ink flex h-full scroll-mt-20 flex-col rounded-card p-7 sm:p-10"
          >
            <p className="eyebrow">Entreprises &amp; organisations</p>
            <h2 className="mt-4 font-display text-5xl font-semibold leading-none tracking-[-0.025em]">
              Entretien dédié
            </h2>
            <p className="mb-7 mt-5 leading-7 text-paper/80">
              Vous avez un usage professionnel — établissement, événement,
              réseau ou équipe ? Le service public reste gratuit, mais votre
              besoin mérite mieux qu’une réponse générique : nous prenons le
              temps d’un entretien pour comprendre votre situation et vous
              orienter.
            </p>
            <CheckList items={BUSINESS_QUESTIONS} onInk />
            <div className="mt-auto flex flex-wrap items-center gap-x-7 gap-y-4 pt-9">
              <a
                href={`${GITHUB_NEW_ISSUE_URL}?title=${encodeURIComponent('Demande d’entretien entreprise')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                Demander un entretien
                <ArrowIcon />
              </a>
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="text-link">
                Voir le code sur GitHub
              </a>
            </div>
          </article>
        </div>
      </section>

      <section className="border-t border-line bg-paper-deep">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:px-8">
          <SectionHeading title="Questions fréquentes sur les tarifs" />
          <div>
            <dl className="divide-y divide-line-strong border-y border-ink">
              {FAQS.map((faq) => (
                <div key={faq.q} className="py-6">
                  <dt className="text-lg font-semibold">{faq.q}</dt>
                  <dd className="mt-2 leading-7 text-ink-soft">{faq.a}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-8 text-ink-soft">
              Envie de comprendre le produit avant de créer un compte ?{' '}
              <Link to="/features" className="font-semibold text-signal-deep underline underline-offset-4 hover:text-ink">
                Découvrez les fonctionnalités
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      <ClosingCta
        title={
          <>
            Commencez <span className="sig">gratuitement</span>, sans carte bancaire
          </>
        }
        text="Créez votre premier QR code en quelques clics, puis modifiez sa destination sans réimprimer."
        to={dashboardTo}
        label={PRIMARY_CTA}
      />
    </>
  );
}
