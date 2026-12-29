import type { Textes } from './langue';

interface Tarifs {
  cta: string;
  eyebrow: string;
  titreMot: string;
  titreSuite: string;
  intro: string;
  lienEntreprises: string;
  public: { eyebrow: string; titre: string; texte: string; inclus: string[] };
  entreprises: { eyebrow: string; titre: string; texte: string; questions: string[]; demander: string; sujet: string; code: string };
  faqTitre: string;
  faq: { q: string; a: string }[];
  decouvrirAvant: string;
  decouvrirLien: string;
  fin: { avant: string; mot: string; apres: string; texte: string };
}

export const TARIFS: Textes<Tarifs> = {
  fr: {
    cta: 'Créer mon premier QR',
    eyebrow: 'Tarifs',
    titreMot: 'Gratuit',
    titreSuite: 'pour le grand public, un entretien pour les entreprises',
    intro:
      'Créez, personnalisez et suivez vos QR codes sans carte bancaire. Pour un usage professionnel, prenons le temps d’un échange dédié.',
    lienEntreprises: 'Entreprises : demander un entretien',
    public: {
      eyebrow: 'Grand public',
      titre: 'Gratuit',
      texte:
        'Toutes les fonctionnalités actuelles sont accessibles gratuitement pour le grand public, sans carte bancaire et sans engagement.',
      inclus: [
        'QR codes statiques et dynamiques',
        '9 formats : lien, texte, email, téléphone, SMS, Wi-Fi, vCard, position et PDF',
        'Personnalisation : couleurs, logo, cadre et niveau de correction',
        'Exports PNG, SVG et PDF',
        'Statistiques de scans',
        'Fiches publiques et cartes de visite',
        'Clés API à permissions fines',
        'Galerie de modèles publics, réservée aux titulaires d’un compte',
      ],
    },
    entreprises: {
      eyebrow: 'Entreprises & organisations',
      titre: 'Entretien dédié',
      texte:
        'Vous avez un usage professionnel — établissement, événement, réseau ou équipe ? Le service public reste gratuit, mais votre besoin mérite mieux qu’une réponse générique : nous prenons le temps d’un entretien pour comprendre votre situation et vous orienter.',
      questions: [
        'Quels usages et quels volumes de QR codes prévoyez-vous ?',
        'Faut-il intégrer la création ou le suivi à vos outils existants ?',
        'Qui gère les contenus et les modifications de destination ?',
        'Quel accompagnement ou quelle organisation vous serait utile ?',
      ],
      demander: 'Demander un entretien',
      sujet: 'Demande d’entretien entreprise',
      code: 'Voir le code sur GitHub',
    },
    faqTitre: 'Questions fréquentes sur les tarifs',
    faq: [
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
    ],
    decouvrirAvant: 'Envie de comprendre le produit avant de créer un compte ?',
    decouvrirLien: 'Découvrez les fonctionnalités',
    fin: {
      avant: 'Commencez',
      mot: 'gratuitement',
      apres: ', sans carte bancaire',
      texte: 'Créez votre premier QR code en quelques clics, puis modifiez sa destination sans réimprimer.',
    },
  },
  en: {
    cta: 'Create my first QR code',
    eyebrow: 'Pricing',
    titreMot: 'Free',
    titreSuite: 'for individuals, a conversation for businesses',
    intro: 'Create, customize and track your QR codes with no credit card. For professional use, let’s take the time to talk.',
    lienEntreprises: 'Businesses: talk to us',
    public: {
      eyebrow: 'Individuals',
      titre: 'Free',
      texte: 'Every current feature is free for individuals, with no credit card and no commitment.',
      inclus: [
        'Static and dynamic QR codes',
        '9 content types: link, text, email, phone, SMS, Wi-Fi, vCard, location and PDF',
        'Customization: colors, logo, frame and error correction',
        'PNG, SVG and PDF exports',
        'Scan statistics',
        'Hosted pages and business cards',
        'API keys with fine-grained permissions',
        'Gallery of public templates, for account holders',
      ],
    },
    entreprises: {
      eyebrow: 'Businesses & organizations',
      titre: 'Let’s talk',
      texte:
        'Using QR codes professionally, for a venue, an event, a network or a team? The public service stays free, but your needs deserve more than a generic answer. We’ll take the time to understand your situation and point you in the right direction.',
      questions: [
        'What will you use QR codes for, and how many?',
        'Do you need to connect creation or tracking to your existing tools?',
        'Who manages the content and the destination changes?',
        'What kind of support or setup would help you?',
      ],
      demander: 'Talk to us',
      sujet: 'Business enquiry',
      code: 'View the code on GitHub',
    },
    faqTitre: 'Pricing questions',
    faq: [
      {
        q: 'Is Free QR Code really free?',
        a: 'Yes. The service is free for individuals, with no credit card: creation, customization, scan tracking and all current features are included.',
      },
      {
        q: 'Do I need an account?',
        a: 'Yes. A free account gives you the dashboard, where you create and manage your QR codes and use the gallery of public templates.',
      },
      {
        q: 'Can I use the public templates without an account?',
        a: 'No. The template gallery is for account holders. Each template pre-fills the content type and the style of the QR code.',
      },
      {
        q: 'Why a conversation for businesses?',
        a: 'Because professional use often raises questions about volume, integration, organization or support. Talking lets us understand what you need and answer precisely.',
      },
      {
        q: 'How do I get in touch or contribute?',
        a: 'The project is open source on GitHub. Open an issue there to start a conversation, suggest an improvement or support the project.',
      },
    ],
    decouvrirAvant: 'Want to know the product before you create an account?',
    decouvrirLien: 'Explore the features',
    fin: {
      avant: 'Start for',
      mot: 'free',
      apres: ', no credit card',
      texte: 'Create your first QR code in a few clicks, then change its destination without reprinting.',
    },
  },
};
