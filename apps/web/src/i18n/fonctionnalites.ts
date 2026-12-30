import type { Textes } from './langue';

interface Fonctionnalites {
  cta: string;
  eyebrow: string;
  titreAvant: string;
  titreMot: string;
  titreApres: string;
  intro: string;
  tarifs: string;
  listeTitre: string;
  liste: { title: string; text: string }[];
  etapesTitre: string;
  etapes: { number: string; title: string; text: string }[];
  engagementsTitre: string;
  engagementsIntro: string;
  engagements: string[];
  fin: { avant: string; mot: string; apres: string; texte: string };
}

export const FONCTIONNALITES: Textes<Fonctionnalites> = {
  fr: {
    cta: 'Créer mon premier QR',
    eyebrow: 'Fonctionnalités',
    titreAvant: 'Tout ce qu’il faut pour créer,',
    titreMot: 'imprimer',
    titreApres: 'et suivre un QR code',
    intro:
      'Free QR Code réunit la génération, la personnalisation, les fiches publiques et les statistiques dans un outil gratuit. Sans carte bancaire et sans service tiers pour afficher vos pages.',
    tarifs: 'Voir les tarifs',
    listeTitre: 'Des fonctionnalités concrètes, pas des promesses',
    liste: [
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
    ],
    etapesTitre: 'Trois étapes, de l’idée à l’impression',
    etapes: [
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
    ],
    engagementsTitre: 'Un outil simple, des engagements clairs',
    engagementsIntro:
      'La création de QR statiques et dynamiques, la personnalisation et les statistiques sont gratuites. Les pages publiques de fiches ne chargent aucune police, image ou script provenant d’un tiers.',
    engagements: [
      'Sans carte bancaire et sans compte payant obligatoire',
      'Adresses IP anonymisées avant stockage des statistiques',
      'Aucun HTML ni Markdown fourni par l’utilisateur dans les fiches',
      'Exports PNG, SVG et PDF disponibles immédiatement',
      'Suppression réelle des données et des fiches à la demande',
    ],
    fin: {
      avant: 'Créez votre',
      mot: 'premier',
      apres: 'QR code en moins de deux minutes',
      texte: 'Gratuit, sans carte bancaire. Vous pourrez modifier la destination plus tard sans réimprimer.',
    },
  },
  en: {
    cta: 'Create my first QR code',
    eyebrow: 'Features',
    titreAvant: 'Everything you need to create,',
    titreMot: 'print',
    titreApres: 'and track a QR code',
    intro:
      'Free QR Code brings generation, customization, hosted pages and statistics together in one free tool. No credit card, and no third-party service needed to show your pages.',
    tarifs: 'See pricing',
    listeTitre: 'Features you can use today',
    liste: [
      {
        title: 'Static QR codes',
        text: 'The content is baked into the QR code: no server to reach, no expiry. Ideal for guest Wi-Fi or a permanent link.',
      },
      {
        title: 'Dynamic QR codes',
        text: 'The QR code points to a short link. Change the destination whenever you like, without reprinting the poster, menu or badge.',
      },
      {
        title: 'Customization',
        text: 'Colors, background, center logo, size, frame and error correction level. The live preview shows the final result.',
      },
      {
        title: '9 content types',
        text: 'Link, text, email, phone, SMS, Wi-Fi, vCard, location and PDF. Each one is checked before the code is generated.',
      },
      {
        title: 'Hosted pages',
        text: 'Build a page with the fields you need, such as contact details, opening hours or an offer, and publish it at its own address.',
      },
      {
        title: 'Business cards',
        text: 'A card opens as an information page first. Your visitor then chooses whether to save the contact to their phone as a vCard.',
      },
      {
        title: 'Scan statistics',
        text: 'Total scans and scans per QR code, right in the dashboard. IP addresses are anonymized before storage.',
      },
      {
        title: 'PNG, SVG and PDF exports',
        text: 'PNG for the web and everyday printing, SVG for sharp output at any size, PDF for professional printing.',
      },
      {
        title: 'API and scoped keys',
        text: 'Create, list and manage QR codes from your own tools, with fine-grained API keys you can revoke in one click.',
      },
      {
        title: 'Public template gallery',
        text: 'Ready-made designs for account holders: the content type and the style of the QR code are already filled in.',
      },
    ],
    etapesTitre: 'Three steps from idea to print',
    etapes: [
      {
        number: '1',
        title: 'Choose the content',
        text: 'A link, a hosted page, a business card, a Wi-Fi network… The form checks your data as you type.',
      },
      {
        number: '2',
        title: 'Style the QR code',
        text: 'Colors, logo, size and error correction. The preview matches the file you download.',
      },
      {
        number: '3',
        title: 'Share and track',
        text: 'Download as PNG, SVG or PDF, print it, then follow the scans. If the destination changes, there’s nothing to reprint.',
      },
    ],
    engagementsTitre: 'A simple tool with clear commitments',
    engagementsIntro:
      'Static and dynamic QR codes, customization and statistics are free. Hosted pages load no third-party fonts, images or scripts.',
    engagements: [
      'No credit card and no mandatory paid plan',
      'IP addresses anonymized before statistics are stored',
      'No user-supplied HTML or Markdown in hosted pages',
      'PNG, SVG and PDF exports available immediately',
      'Data and pages actually deleted when you ask',
    ],
    fin: {
      avant: 'Create your',
      mot: 'first',
      apres: 'QR code in under two minutes',
      texte: 'Free, no credit card. You can change the destination later without reprinting.',
    },
  },
};
