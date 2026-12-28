import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { CheckList, ClosingCta, PageHero, PrimaryLink, SectionHeading } from '@/components/brand';

const PRIMARY_CTA = 'Créer mon premier QR';

const FEATURES = [
  {
    title: 'QR statiques',
    text: 'Le contenu est gravé dans le QR : aucun serveur à joindre, aucune expiration. Idéal pour un Wi-Fi invité ou un lien permanent.',
  },
  {
    title: 'QR dynamiques',
    text: 'Le QR pointe vers un alias court. Vous changez la destination quand vous voulez, sans réimprimer l’affiche, le menu ou le badge.',
  },
  {
    title: 'Personnalisation',
    text: 'Couleurs, fond, logo central, taille, cadre et niveau de correction d’erreur. L’aperçu en direct montre le rendu final.',
  },
  {
    title: '9 formats de contenu',
    text: 'Lien, texte, email, téléphone, SMS, Wi-Fi, vCard, géolocalisation et PDF. Chaque format est validé avant génération.',
  },
  {
    title: 'Fiches structurées',
    text: 'Composez un document à champs libres — coordonnées, horaires, offre, informations pratiques — et publiez-le sur une page dédiée.',
  },
  {
    title: 'Cartes de visite',
    text: 'Une carte s’affiche d’abord comme une page d’informations. Le visiteur choisit ensuite d’ajouter le contact à son téléphone via une vCard.',
  },
  {
    title: 'Statistiques de scans',
    text: 'Nombre de scans total et par QR, directement dans le tableau de bord. Les adresses IP sont anonymisées avant stockage.',
  },
  {
    title: 'Exports PNG, SVG, PDF',
    text: 'PNG pour le web et le print courant, SVG pour un rendu net à toute taille, PDF pour l’impression professionnelle.',
  },
  {
    title: 'API et clés à permissions',
    text: 'Créez, listez et gérez vos QR depuis vos propres outils avec des clés API à permissions fines, révocables en un clic.',
  },
  {
    title: 'Galerie de modèles publics',
    text: 'Des designs prêts à l’emploi, réservés aux titulaires d’un compte : le type de contenu et le style du QR sont préremplis.',
  },
];

const STEPS = [
  {
    number: '1',
    title: 'Choisissez le contenu',
    text: 'Un lien, une fiche, une carte de visite, un Wi-Fi… Le formulaire valide les données au fur et à mesure.',
  },
  {
    number: '2',
    title: 'Personnalisez le QR',
    text: 'Couleurs, logo, taille et correction d’erreur. L’aperçu est identique au fichier téléchargé.',
  },
  {
    number: '3',
    title: 'Partagez et suivez',
    text: 'Téléchargez en PNG, SVG ou PDF, imprimez, puis suivez les scans sans réimprimer si la destination change.',
  },
];

const COMMITMENTS = [
  'Sans carte bancaire et sans compte payant obligatoire',
  'Adresses IP anonymisées avant stockage des statistiques',
  'Aucun HTML ni Markdown fourni par l’utilisateur dans les fiches',
  'Exports PNG, SVG et PDF disponibles immédiatement',
  'Suppression réelle des données et des fiches à la demande',
];

export default function FeaturesPage() {
  const { user } = useAuth();
  const dashboardTo = user ? '/dashboard' : '/register';

  return (
    <>
      <PageHero
        eyebrow="Fonctionnalités"
        title={
          <>
            Tout ce qu’il faut pour créer, <span className="sig sig-mark">imprimer</span> et suivre un QR code
          </>
        }
        intro="Free QR Code réunit la génération, la personnalisation, les fiches publiques et les statistiques dans un outil gratuit. Sans carte bancaire et sans service tiers pour afficher vos pages."
      >
        <PrimaryLink to={dashboardTo}>{PRIMARY_CTA}</PrimaryLink>
        <Link to="/pricing" className="text-link">
          Voir les tarifs
        </Link>
      </PageHero>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-6 lg:px-8 lg:py-28">
        <SectionHeading title="Des fonctionnalités concrètes, pas des promesses" />
        <div className="mt-12 grid gap-x-12 sm:grid-cols-2">
          {FEATURES.map((feature) => (
            <article key={feature.title} className="border-t border-line-strong py-8">
              <h3 className="font-display text-2xl font-semibold tracking-[-0.015em]">{feature.title}</h3>
              <p className="mt-2 max-w-prose leading-7 text-ink-soft">{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-paper-deep">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-6 lg:px-8 lg:py-24">
          <SectionHeading title="Trois étapes, de l’idée à l’impression" />
          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map((step) => (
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
            title="Un outil simple, des engagements clairs"
            intro="La création de QR statiques et dynamiques, la personnalisation et les statistiques sont gratuites. Les pages publiques de fiches ne chargent aucune police, image ou script provenant d’un tiers."
          />
          <div className="panel p-7 sm:p-9">
            <CheckList items={COMMITMENTS} />
          </div>
        </div>
      </section>

      <ClosingCta
        title={
          <>
            Créez votre <span className="sig">premier</span> QR code en moins de deux minutes
          </>
        }
        text="Gratuit, sans carte bancaire. Vous pourrez modifier la destination plus tard sans réimprimer."
        to={dashboardTo}
        label={PRIMARY_CTA}
      />
    </>
  );
}
