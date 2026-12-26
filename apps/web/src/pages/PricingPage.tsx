import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { GITHUB_NEW_ISSUE_URL, GITHUB_URL } from '@/seo/metadata';

const PRIMARY_CTA = 'Créer mon premier QR';

function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
      className="h-4 w-4"
    >
      <path d="M2.5 8h11M10 4.5 13.5 8 10 11.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
      className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600"
    >
      <path d="m4 10.5 4 4 8-9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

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
    <div className="bg-white">
      <section className="relative overflow-hidden border-b border-gray-200 bg-gray-50">
        <div aria-hidden="true" className="qr-grid-bg pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600">
            Tarifs
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
            Gratuit pour le grand public, un entretien pour les entreprises
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-gray-600">
            Créez, personnalisez et suivez vos QR codes sans carte bancaire.
            Pour un usage professionnel, prenons le temps d’un échange dédié.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              to={dashboardTo}
              className="group inline-flex items-center gap-2 rounded-md bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
            >
              {PRIMARY_CTA}
              <ArrowIcon />
            </Link>
            <a
              href="#entreprises"
              className="text-sm font-semibold text-gray-900 hover:text-indigo-600"
            >
              Entreprises : demander un entretien
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <article className="flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600">
              Grand public
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-gray-900">
              Gratuit
            </h2>
            <p className="mt-4 leading-7 text-gray-600">
              Toutes les fonctionnalités actuelles sont accessibles gratuitement
              pour le grand public, sans carte bancaire et sans engagement.
            </p>
            <ul className="mt-6 space-y-3 text-sm leading-6 text-gray-700">
              {PUBLIC_INCLUDED.map((item) => (
                <li key={item} className="flex gap-3">
                  <CheckIcon />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Link
                to={dashboardTo}
                className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
              >
                {PRIMARY_CTA}
                <ArrowIcon />
              </Link>
            </div>
          </article>

          <article
            id="entreprises"
            className="flex h-full scroll-mt-20 flex-col rounded-2xl border-2 border-indigo-600 bg-white p-8 shadow-sm"
          >
            <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600">
              Entreprises &amp; organisations
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-gray-900">
              Entretien dédié
            </h2>
            <p className="mt-4 leading-7 text-gray-600">
              Vous avez un usage professionnel — établissement, événement,
              réseau ou équipe ? Le service public reste gratuit, mais votre
              besoin mérite mieux qu’une réponse générique : nous prenons le
              temps d’un entretien pour comprendre votre situation et vous
              orienter.
            </p>
            <ul className="mt-6 space-y-3 text-sm leading-6 text-gray-700">
              {BUSINESS_QUESTIONS.map((item) => (
                <li key={item} className="flex gap-3">
                  <CheckIcon />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href={`${GITHUB_NEW_ISSUE_URL}?title=${encodeURIComponent('Demande d’entretien entreprise')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
              >
                Demander un entretien
                <ArrowIcon />
              </a>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-gray-900 hover:text-indigo-600"
              >
                Voir le code sur GitHub
              </a>
            </div>
          </article>
        </div>
      </section>

      <section className="border-y border-gray-200 bg-gray-50">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900">
            Questions fréquentes sur les tarifs
          </h2>
          <dl className="mt-8 divide-y divide-gray-200 border-y border-gray-200">
            {FAQS.map((faq) => (
              <div key={faq.q} className="py-5">
                <dt className="text-base font-semibold text-gray-900">{faq.q}</dt>
                <dd className="mt-2 leading-7 text-gray-600">{faq.a}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 text-sm text-gray-500">
            Envie de comprendre le produit avant de créer un compte ?{' '}
            <Link to="/features" className="font-medium text-indigo-600 hover:text-indigo-500">
              Découvrez les fonctionnalités
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="bg-gray-900">
        <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-white">
            Commencez gratuitement, sans carte bancaire
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-gray-300">
            Créez votre premier QR code en quelques clics, puis modifiez sa
            destination sans réimprimer.
          </p>
          <div className="mt-8">
            <Link
              to={dashboardTo}
              className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              {PRIMARY_CTA}
              <ArrowIcon />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
