import type { Textes } from './langue';

interface Accueil {
  cta: string;
  heroEyebrow: string;
  heroTitre: string;
  heroMot: string;
  heroTexte: string;
  tableauDeBord: string;
  voirComment: string;
  rassurance: string;
  garantiesLabel: string;
  garanties: { term?: string; count?: number; suffix?: string; def: string }[];
  beneficesTitre: string;
  benefices: { title: string; text: string; large: boolean }[];
  etapesTitre: string;
  etapes: { n: string; title: string; text: string }[];
  choixTitre: string;
  choixIntro: string;
  statique: { titre: string; texte: string; points: string[] };
  dynamique: { titre: string; badge: string; texte: string; points: string[] };
  usagesTitre: string;
  usages: { title: string; text: string }[];
  faqTitre: string;
  faq: { q: string; a: string }[];
  entreprises: { eyebrow: string; titre: string; texte: string; demander: string; sujet: string; tarifs: string };
  openSource: { eyebrow: string; titre: string; texte: string; lien: string };
  fin: { avant: string; mot: string; apres: string; texte: string };
}

export const ACCUEIL: Textes<Accueil> = {
  fr: {
    cta: 'Créer mon premier QR',
    heroEyebrow: 'QR codes statiques & dynamiques',
    heroTitre: 'Générateur de QR code gratuit : changez la destination sans',
    heroMot: 'réimprimer',
    heroTexte:
      'Créez des QR codes à vos couleurs, modifiez leur cible à tout moment et mesurez chaque scan. Gratuit, en quelques clics.',
    tableauDeBord: 'Aller au tableau de bord',
    voirComment: 'Voir comment ça marche',
    rassurance: 'Gratuit · Sans carte bancaire · PNG, SVG, PDF',
    garantiesLabel: 'Garanties',
    garanties: [
      { term: 'Gratuit', def: 'sans carte bancaire' },
      { count: 9, suffix: ' formats', def: 'lien, Wi-Fi, vCard, PDF…' },
      { term: 'Suivi réel', def: 'scans mesurés par QR' },
      { term: 'Données protégées', def: 'IP anonymisées, RGPD' },
    ],
    beneficesTitre: 'Des QR codes qui continuent de travailler après impression',
    benefices: [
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
    ],
    etapesTitre: 'Trois étapes, pas de compte à rebours',
    etapes: [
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
    ],
    choixTitre: 'Statique ou dynamique ?',
    choixIntro: 'Les deux sont gratuits. Le bon choix dépend de ce qui peut changer après impression.',
    statique: {
      titre: 'Statique',
      texte: 'Le contenu est gravé dans le QR.',
      points: ['Contenu simple et définitif', 'Fonctionne sans serveur ni suivi', 'Idéal : Wi-Fi invités, vCard, lien permanent'],
    },
    dynamique: {
      titre: 'Dynamique',
      badge: 'Recommandé',
      texte: 'Le QR pointe vers un alias que vous pilotez.',
      points: ['Destination modifiable sans réimprimer', 'Statistiques de scans par QR', 'Idéal : menus, campagnes, affiches, événements'],
    },
    usagesTitre: 'Là où un QR change la donne',
    usages: [
      { title: 'Restaurants', text: 'Menu sur table, modifiable à chaque changement de carte.' },
      { title: 'Événements', text: 'Billetterie, programme, plan d’accès sur un seul QR.' },
      { title: 'Cartes de visite', text: 'vCard scannable : vos coordonnées dans le téléphone en 2 secondes.' },
      { title: 'Accueil visiteurs', text: 'Wi-Fi invités sans dicter un mot de passe de 24 caractères.' },
    ],
    faqTitre: 'Ce que l’on nous demande avant de se lancer',
    faq: [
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
    ],
    entreprises: {
      eyebrow: 'Entreprises',
      titre: 'Un usage professionnel mérite un entretien',
      texte:
        'Free QR Code reste gratuit pour le grand public. Pour les entreprises, chaque besoin mérite un échange : volume, intégration, organisation ou accompagnement. Prenons le temps d’un entretien pour y voir clair.',
      demander: 'Demander un entretien',
      sujet: 'Demande d’entretien entreprise',
      tarifs: 'Voir la page Tarifs',
    },
    openSource: {
      eyebrow: 'Open source',
      titre: 'Le code est ouvert, les idées aussi',
      texte:
        'Free QR Code est publié sous licence MIT. Consultez le code, proposez une amélioration ou soutenez le projet sur GitHub.',
      lien: 'Voir le projet sur GitHub',
    },
    fin: {
      avant: 'Créez un QR qui restera',
      mot: 'valable',
      apres: 'même quand vos infos changeront',
      texte: 'Compte gratuit, premier QR en moins de deux minutes.',
    },
  },
  en: {
    cta: 'Create my first QR code',
    heroEyebrow: 'Static & dynamic QR codes',
    heroTitre: 'Free QR code generator: change the destination without',
    heroMot: 'reprinting',
    heroTexte:
      'Create QR codes in your own colors, edit where they lead at any time, and count every scan. Free, in a few clicks.',
    tableauDeBord: 'Go to the dashboard',
    voirComment: 'See how it works',
    rassurance: 'Free · No credit card · PNG, SVG, PDF',
    garantiesLabel: 'What you get',
    garanties: [
      { term: 'Free', def: 'no credit card' },
      { count: 9, suffix: ' content types', def: 'link, Wi-Fi, vCard, PDF…' },
      { term: 'Real tracking', def: 'scans counted per QR code' },
      { term: 'Private by design', def: 'anonymized IPs, GDPR' },
    ],
    beneficesTitre: 'QR codes that keep working after they’re printed',
    benefices: [
      {
        title: 'Change the destination without reprinting',
        text: 'Dynamic QR codes use a short link. The card, menu or poster stays where it is; you edit the link behind it.',
        large: true,
      },
      {
        title: 'Your colors, your logo',
        text: 'Color, background, size, error correction and frame: every QR code matches your brand.',
        large: false,
      },
      {
        title: 'Know when people scan',
        text: 'Total scans and a breakdown for each QR code, right in your dashboard.',
        large: false,
      },
      {
        title: 'Connect your tools with the API',
        text: 'API keys with fine-grained permissions to create and manage QR codes from your own systems.',
        large: false,
      },
    ],
    etapesTitre: 'Three steps and you’re done',
    etapes: [
      {
        n: '1',
        title: 'Choose the content',
        text: 'Link, text, email, phone, SMS, Wi-Fi, vCard, location or PDF: 9 content types supported.',
      },
      {
        n: '2',
        title: 'Style it',
        text: 'Colors, logo, size. The live preview shows exactly what you’ll print.',
      },
      {
        n: '3',
        title: 'Share and track',
        text: 'Download as PNG, SVG or PDF, put it out there, then watch the scans come in.',
      },
    ],
    choixTitre: 'Static or dynamic?',
    choixIntro: 'Both are free. The right choice depends on what might change after printing.',
    statique: {
      titre: 'Static',
      texte: 'The content is baked into the QR code.',
      points: ['Simple content that won’t change', 'Works with no server and no tracking', 'Best for guest Wi-Fi, vCards, permanent links'],
    },
    dynamique: {
      titre: 'Dynamic',
      badge: 'Recommended',
      texte: 'The QR code points to a short link you control.',
      points: ['Edit the destination without reprinting', 'Scan statistics for each QR code', 'Best for menus, campaigns, posters, events'],
    },
    usagesTitre: 'Where a QR code makes the difference',
    usages: [
      { title: 'Restaurants', text: 'A menu on every table, updated whenever the kitchen changes it.' },
      { title: 'Events', text: 'Tickets, program and directions behind a single QR code.' },
      { title: 'Business cards', text: 'A vCard to scan: your contact details saved in 2 seconds.' },
      { title: 'Visitors', text: 'Guest Wi-Fi without spelling out a 24-character password.' },
    ],
    faqTitre: 'What people ask before they start',
    faq: [
      {
        q: 'Is it really free?',
        a: 'Yes. Static and dynamic QR codes, customization and statistics are all free, with no credit card.',
      },
      {
        q: 'What’s the difference between a static and a dynamic QR code?',
        a: 'A static QR code holds the content itself: to change the destination, you have to reprint it. A dynamic one points to a short link you can redirect at any time, and it counts scans.',
      },
      {
        q: 'Can I edit a QR code after printing it?',
        a: 'Yes, if it is dynamic. Change the destination in your dashboard and the next scan goes to the new address. The printed code stays the same.',
      },
      {
        q: 'Which export formats are available?',
        a: 'PNG for the web and everyday printing, SVG for sharp vector output at any size, and PDF for professional printing.',
      },
      {
        q: 'What happens to my scan data?',
        a: 'It is only used for your statistics. IP addresses are anonymized before storage, and you can export or delete your data.',
      },
      {
        q: 'Can I create QR codes from my own tools?',
        a: 'Yes, with API keys: separate permissions for reading, creating, deleting and statistics, and one-click revocation.',
      },
      {
        q: 'Are there ready-made templates?',
        a: 'Yes. Once you have an account, the dashboard includes a gallery of public templates. Each one pre-fills the content type and style; you add your own content.',
      },
      {
        q: 'What about businesses?',
        a: 'The service stays free for individuals. For businesses, we offer a conversation to understand your use, volume and integration needs. It starts on GitHub.',
      },
    ],
    entreprises: {
      eyebrow: 'Business',
      titre: 'Professional use deserves a conversation',
      texte:
        'Free QR Code stays free for individuals. For businesses, every need is different: volume, integration, organization or support. Let’s talk it through.',
      demander: 'Talk to us',
      sujet: 'Business enquiry',
      tarifs: 'See pricing',
    },
    openSource: {
      eyebrow: 'Open source',
      titre: 'Open code, open to ideas',
      texte: 'Free QR Code is released under the MIT license. Read the code, suggest an improvement or support the project on GitHub.',
      lien: 'View the project on GitHub',
    },
    fin: {
      avant: 'Create a QR code that stays',
      mot: 'valid',
      apres: 'even when your information changes',
      texte: 'Free account, first QR code in under two minutes.',
    },
  },
};
