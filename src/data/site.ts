import type { CtaContent, NavItem, PageIntro, Stat } from "./types";

export const SITE = {
  name: "GIEEBI GABON",
  legalName: "GIEEBI GABON SARL",
  fullName: "Gnenguele Intervention, Eau, Électricité & Industriel",
  url: "https://www.gieebi.com",
  foundingYear: 2012,
  /** Logo officiel (public/logo.png). */
  logo: "/logo.png",
  tagline: "La précision et l'excellence au service de vos projets.",
  shortPitch:
    "Entreprise gabonaise de BTP depuis 2012 : travaux en eau, électricité haute et basse tension et bâtiment tous corps d'état.",
  email: "gieebi.gab@gmail.com",
  phones: [
    { display: "011 74 39 48", tel: "+24111743948" },
    { display: "077 71 88 03", tel: "+24177718803" },
    { display: "066 55 06 09", tel: "+24166550609" },
  ],
  whatsapp: "https://wa.me/24177718803",
  address: "Lalala à droite, à côté du complexe scolaire Le Rocher, Libreville",
  copyright: "GIEEBI GABON SARL - Tous droits réservés.",
} as const;

export const NAV: NavItem[] = [
  { label: "Accueil", to: "/" },
  { label: "Services", to: "/services" },
  { label: "Réalisations", to: "/realisations" },
  { label: "À propos", to: "/a-propos" },
  { label: "Équipe", to: "/equipe" },
  { label: "Contact", to: "/contact" },
];

export const NAV_EXTRA: NavItem[] = [{ label: "Politique RSE", to: "/a-propos#rse" }];

export const DEVIS_LINK = "/contact#devis";
export const DEVIS_LABEL = "Demander un devis";

/** Réseaux sociaux : renseigner l'adresse pour afficher le lien (les entrées vides sont masquées). */
export const SOCIALS: {
  label: string;
  href: string;
  icon: "whatsapp" | "facebook" | "linkedin" | "youtube" | "tiktok";
}[] = [
  { label: "WhatsApp", href: "https://wa.me/24177718803", icon: "whatsapp" },
  // TODO : remplacer par l'adresse exacte de chaque page GIEEBI GABON.
  { label: "Facebook", href: "https://www.facebook.com/share/1ELGgjXDyH/", icon: "facebook" },
  { label: "YouTube", href: "https://www.youtube.com/@gieebigabon801", icon: "youtube" },
  { label: "TikTok", href: "https://www.tiktok.com/@gieebi.gabon?_r=1&_t=ZS-9BtMpBp7sG4", icon: "tiktok" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/gieebi-gabon?skipRedirect=true&viewAsMember=true&lipi=urn%3Ali%3Apage%3Ad_flagship3_company_admin%3Bf663d3f5-7d04-432b-b216-920c4310b904&contentTrackingId=a3j0p69QR8SWjgI4Tjbbrg%3D%3D&viewName=premium-nav-upsell-text&upsellOrderOrigin=Tracking%3Av1%3Apremium_page_admin_top_nav_upsell%3ACompany%20Pages%20SKU%3AIn-Product", icon: "linkedin" },
];

export const HUD = {
  topLeft: "LIBREVILLE · GABON",
  topRight: "Lalala à droite",
  bottomRight: "BTP · DEPUIS 2012",
  clockLabel: "LBV",
};

export const HOME = {
  metaTitle: "GIEEBI GABON, Eau, Électricité, Génie civil à Libreville",
  metaDescription:
    "GIEEBI GABON, entreprise gabonaise de BTP depuis 2012 : réseaux d'eau, électricité haute et basse tension, bâtiment tous corps d'état. 4 agences : Libreville, Port-Gentil, Moanda, Oyem.",
  logoHint: "CLIQUEZ · LA FOUDRE RÉPOND",
  pill: ["EAU", "ÉLECTRICITÉ", "GÉNIE CIVIL"],
  ctaPrimary: "Obtenir un devis",
  ctaSecondary: "Voir nos réalisations",
  scroll: "DÉFILER",
  metiersEyebrow: "Nos métiers",
  metiersTitle: "Trois métiers. Un seul partenaire.",
  realisationsEyebrow: "Sur le terrain",
  realisationsTitle: "Le terrain, notre meilleure référence.",
  realisationsCta: "Voir d'autres réalisations",
  marqueeLabel: "Nos métiers et nos villes",
};

export const MARQUEE_WORDS = [
  "EAU",
  "ÉLECTRICITÉ",
  "GÉNIE CIVIL",
  "LIBREVILLE",
  "PORT-GENTIL",
  "MOANDA",
  "OYEM",
];

export const DECLARATION = {
  eyebrow: "Notre engagement",
  text: "Depuis 2012, nous concrétisons vos projets grâce à un savoir-faire d'exception et à un souci minutieux du détail. Eau, électricité haute et basse tension, bâtiment tous corps d'état : nous construisons des projets qui durent toute une vie.",
  /** Mots mis en valeur (en bleu) une fois allumés. */
  keywords: [
    "2012,",
    "savoir-faire",
    "d'exception",
    "Eau,",
    "électricité",
    "bâtiment",
    "toute",
    "une",
    "vie.",
  ],
  link: { label: "Découvrir notre histoire", to: "/a-propos" },
};

export const STATS: Stat[] = [
  { value: 13, label: "ans d'expérience" },
  { value: 60, prefix: "+", label: "projets livrés par an" },
  { value: 98, suffix: " %", label: "de satisfaction client" },
  { value: 4, label: "agences au Gabon" },
];

export const STATS_EYEBROW = "En chiffres";

/** Appel à l'action de fin de page : un contenu différent par page (aucune répétition). */
export const CTAS: Record<"home" | "services" | "realisations" | "apropos" | "equipe", CtaContent> = {
  home: {
    eyebrow: "Votre projet",
    title: "Construisons quelque chose ensemble",
    text: "Un réseau d'eau, une installation électrique, un bâtiment : décrivez-nous votre besoin, nous revenons vers vous rapidement avec une proposition claire.",
    primary: "Demander un devis",
    secondary: { label: "Appeler le 011 74 39 48", tel: "+24111743948" },
  },
  services: {
    eyebrow: "Un seul interlocuteur",
    title: "Un chantier, un chef de projet",
    text: "Plomberie, électricité, gros œuvre : un responsable unique coordonne tous les corps d'état de votre chantier, du chiffrage à la réception.",
    primary: "Chiffrer mon projet",
    secondary: { label: "Parcourir nos chantiers", to: "/realisations" },
  },
  realisations: {
    eyebrow: "Prochain chantier",
    title: "Votre ouvrage sera le prochain",
    text: "Confiez-nous votre projet : nous l'étudions, le chiffrons et le réalisons avec la même exigence que chacun des chantiers présentés ici.",
    primary: "Lancer mon projet",
    secondary: { label: "Découvrir nos métiers", to: "/services" },
  },
  apropos: {
    eyebrow: "La suite de l'histoire",
    title: "Écrivons le prochain chapitre",
    text: "Clients, partenaires, jeunes talents : notre croissance se construit avec celles et ceux qui nous font confiance.",
    primary: "Travailler avec nous",
    secondary: { label: "Rencontrer l'équipe", to: "/equipe" },
  },
  equipe: {
    eyebrow: "À votre écoute",
    title: "Parlez directement à nos responsables",
    text: "La direction et les chefs d'agence étudient votre projet, où qu'il se situe au Gabon.",
    primary: "Être rappelé",
    secondary: { label: "Trouver une agence", to: "/contact" },
  },
};

export const MAP_SECTION = {
  eyebrow: "Nos agences",
  title: "Made in Gabon. Partout au Gabon",
  text: "Quatre agences pour intervenir rapidement sur tout le territoire, du littoral au Haut-Ogooué.",
};

export const TESTIMONIALS_HEAD = { eyebrow: "Ils nous font confiance", title: "La parole à nos clients" };
export const PARTNERS_HEAD = { eyebrow: "Partenaires", title: "Ils travaillent avec nous" };

export const PAGES: Record<"services" | "realisations" | "apropos" | "equipe" | "contact", PageIntro> = {
  services: {
    num: "02",
    eyebrow: "Services",
    title: "Du réseau d'eau au bâtiment livré",
    intro:
      "Nous sommes spécialisés dans un large éventail de services de construction, de travaux en eau et en électricité industriels.",
    metaTitle: "Services, Eau, Énergie, Bâtiment | GIEEBI GABON",
    metaDescription:
      "Réseaux d'eau potable, forages, électricité industrielle, haute et basse tension, postes de transformation, construction et réhabilitation de bâtiments au Gabon.",
  },
  realisations: {
    num: "03",
    eyebrow: "Réalisations",
    title: "Des chantiers qui parlent pour nous",
    intro:
      "Génie civil, hydraulique, électricité : un aperçu des ouvrages réalisés par nos équipes à travers le Gabon.",
    metaTitle: "Réalisations, nos chantiers au Gabon | GIEEBI GABON",
    metaDescription:
      "Découvrez les chantiers de GIEEBI GABON : génie civil, hydraulique, électricité haute et basse tension à Libreville, Port-Gentil, Moanda et Oyem.",
  },
  apropos: {
    num: "04",
    eyebrow: "À propos",
    title: "Gnenguele Intervention, Eau, Électricité & Industriel",
    intro:
      "Créée en 2012 par Monsieur GNENGUELE MBADJANGOYE Grequet Hulriche, GIEEBI GABON est une entreprise gabonaise spécialisée dans les travaux en eau (domestique et industriel), en électricité (haute et basse tension) et en bâtiment tous corps d'état.",
    metaTitle: "À propos, histoire et engagements | GIEEBI GABON",
    metaDescription:
      "Créée en 2012 à Libreville, GIEEBI GABON est une SARL gabonaise de BTP présente à Libreville, Moanda, Port-Gentil et Oyem. Histoire, fondateur et politique RSE.",
  },
  equipe: {
    num: "05",
    eyebrow: "Équipe",
    title: "Les femmes et les hommes derrière chaque chantier",
    intro:
      "Une direction engagée et des chefs d'agence présents sur le terrain, dans chaque région où nous intervenons.",
    metaTitle: "Équipe, direction et chefs d'agence | GIEEBI GABON",
    metaDescription:
      "Rencontrez la direction de GIEEBI GABON et les chefs d'agence de Libreville, Port-Gentil, Moanda et Oyem.",
  },
  contact: {
    num: "06",
    eyebrow: "Contact",
    title: "Parlons de votre projet",
    intro:
      "Une question, un devis, une intervention ? Appelez-nous, écrivez-nous ou remplissez le formulaire : nous vous répondons rapidement.",
    metaTitle: "Contact et devis | GIEEBI GABON",
    metaDescription:
      "Contactez GIEEBI GABON : 011 74 39 48, 077 71 88 03, gieebi.gab@gmail.com. Demandez un devis pour vos travaux d'eau, d'électricité ou de génie civil.",
  },
};

export const CONTACT = {
  cards: [
    { kind: "phone" as const, title: "Téléphone" },
    { kind: "email" as const, title: "E-mail" },
    { kind: "whatsapp" as const, title: "WhatsApp" },
  ],
  whatsappText: "Une photo, une question, un rendez-vous : écrivez-nous directement.",
  whatsappCta: "Ouvrir la discussion",
  form: {
    eyebrow: "Contact",
    title: "Nous écrire",
    text: "Décrivez votre projet en quelques lignes. Nous vous recontactons sous 48 heures ouvrées.",
    fields: {
      name: "Nom et prénom",
      phone: "Téléphone",
      email: "E-mail",
      subject: "Objet de votre demande",
      message: "Description du projet",
    },
    submit: "Envoyer ma demande",
    sending: "Envoi en cours…",
    successTitle: "Demande envoyée",
    success: "Merci ! Votre demande a bien été transmise. Notre équipe vous recontacte très rapidement.",
    error: "L'envoi n'a pas abouti. Vous pouvez réessayer ou nous appeler au 011 74 39 48.",
    errors: {
      name: "Indiquez votre nom (2 caractères minimum).",
      phone: "Indiquez un numéro de téléphone valide.",
      email: "Indiquez une adresse e-mail valide.",
      subject: "Indiquez l'objet de votre demande (3 caractères minimum).",
      message: "Décrivez votre projet en quelques mots (10 caractères minimum).",
      captcha: "Cochez la case « Je ne suis pas un robot ».",
    },
  },
  /** Bouton qui bascule entre les deux formulaires (il affiche toujours l'AUTRE formulaire). */
  switcher: {
    toDevis: "Nous contacter",
    toContact: "Rejoignez-nous",
    hint: "Changer de formulaire",
  },
  /** Formulaire de contact général (emploi, stage, information, partenariat…). */
  message: {
    eyebrow: "Carrières",
    title: "Rejoignez nos équipes",
    text: "Emploi ou stage : choisissez votre demande, joignez votre CV et présentez-vous en quelques lignes. Nous étudions chaque candidature.",
    fields: {
      name: "Nom et prénom",
      email: "E-mail",
      phone: "Téléphone (facultatif)",
      subject: "Objet de votre demande",
      message: "Présentez-vous en quelques lignes",
      /** {max} est remplacé par la limite réglée dans VITE_CV_MAX_KB. */
      file: "Votre CV ou document (PDF, Word — {max} max.)",
    },
    subjects: ["Demande d'emploi", "Demande de stage"],
    subjectPlaceholder: "Veuillez sélectionner",
    /** Objets pour lesquels on demande un document joint. */
    withFile: ["Demande d'emploi", "Demande de stage"],
    filePick: "Choisir un fichier",
    fileNone: "Aucun fichier choisi",
    submit: "Envoyer ma candidature",
    sending: "Envoi en cours…",
    successTitle: "Candidature envoyée",
    success:
      "Merci ! Votre candidature a bien été transmise. Nous revenons vers vous dans les meilleurs délais.",
    error: "L'envoi n'a pas abouti. Vous pouvez réessayer ou écrire à gieebi.contact@gmail.com.",
    errorTooBig:
      "Votre document n'a pas pu être transmis. Envoyez votre candidature et votre CV directement à gieebi.contact@gmail.com.",
    errors: {
      name: "Indiquez votre nom (2 caractères minimum).",
      email: "Indiquez une adresse e-mail valide.",
      phone: "Indiquez un numéro de téléphone valide.",
      subject: "Choisissez l'objet de votre demande.",
      message: "Écrivez votre message (10 caractères minimum).",
      fileRequired: "Joignez votre CV ou un document (PDF ou Word).",
      fileType: "Format accepté : PDF ou Word (.pdf, .doc, .docx).",
      fileSize: "Le fichier dépasse {max}. Enregistrez votre CV en PDF plus léger, puis réessayez.",
      captcha: "Cochez la case « Je ne suis pas un robot ».",
    },
  },
};

export const NOT_FOUND = {
  metaTitle: "Page introuvable | GIEEBI GABON",
  code: "404",
  title: "Court-circuit : cette page n'existe pas",
  text: "Le lien est peut-être erroné ou la page a été déplacée. Revenez à l'accueil pour reprendre la visite.",
  back: "Retour à l'accueil",
  previous: "Page précédente",
};

export const UI = {
  skip: "Aller au contenu",
  menuOpen: "Ouvrir le menu",
  menuClose: "Fermer le menu",
  whatsapp: "Discuter sur WhatsApp",
  call: "Appeler",
  breadcrumbHome: "Accueil",
  footerPages: "Pages",
  footerContact: "Contact",
  footerSocial: "Réseaux",
  backToTop: "Haut de page",
  scrollUp: "Remonter à la section précédente",
  scrollDown: "Descendre à la section suivante",
};
