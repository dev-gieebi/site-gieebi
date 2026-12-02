/**
 * Contenus juridiques : politique de confidentialité et conditions générales d'utilisation.
 *
 * ⚠️ À FAIRE VALIDER PAR UN JURISTE AVANT PUBLICATION.
 * Les mentions « [À COMPLÉTER : …] » signalent une information que seule l'entreprise peut fournir ;
 * elles sont surlignées à l'écran tant qu'elles ne sont pas remplacées.
 *
 * Cadre retenu : loi gabonaise n° 001/2011 du 25 septembre 2011 relative à la protection des données
 * à caractère personnel (autorité : CNPDCP) et, pour les visiteurs situés dans l'Union européenne,
 * le RGPD (règlement UE 2016/679).
 */
import type { PageIntro } from "./types";
import { SITE } from "./site";

export type LegalBlock = string | { list: string[] };
export interface LegalSection {
  id: string;
  title: string;
  blocks: LegalBlock[];
  /** Bouton affiché sous la section (ex. ouvrir les préférences de cookies). */
  action?: "cookie-preferences";
}
export interface LegalDoc {
  page: PageIntro;
  path: string;
  /** Date de dernière mise à jour (affichée en haut de page). */
  updated: string;
  sections: LegalSection[];
}

const CONTACT_RGPD = "gieebi.contact@gmail.com";
const RECRUTEMENT = "gieebigab.recrutement@gmail.com";
const PHONE = "011 74 39 48";
const UPDATED = "2 décembre 2026";

/** Identité de l'éditeur, partagée par les deux documents. */
const EDITEUR: LegalBlock[] = [
  {
    list: [
      `Raison sociale : ${SITE.legalName} (${SITE.fullName})`,
      "Forme juridique : société à responsabilité limitée (SARL)",
      "Capital social : [À COMPLÉTER : montant en FCFA]",
      "RCCM : [À COMPLÉTER : numéro d'immatriculation]",
      "NIF : [À COMPLÉTER : numéro d'identification fiscale]",
      `Siège social : ${SITE.address}, Gabon`,
      `Téléphone : ${PHONE} · E-mail : ${CONTACT_RGPD}`,
      "Directeur de la publication : [À COMPLÉTER : nom et fonction du représentant légal]",
    ],
  },
  "Hébergeur du site : [À COMPLÉTER : nom, adresse et téléphone de l'hébergeur]",
];

export const PRIVACY: LegalDoc = {
  path: "/politique-de-confidentialite",
  updated: UPDATED,
  page: {
    num: "§1",
    eyebrow: "Données personnelles",
    title: "Politique de confidentialité",
    intro:
      "Comment GIEEBI GABON collecte, utilise et protège les informations que vous nous confiez via ce site, et comment exercer vos droits.",
    metaTitle: "Politique de confidentialité | GIEEBI GABON",
    metaDescription:
      "Données collectées par le site de GIEEBI GABON, finalités, durées de conservation, destinataires, cookies et exercice de vos droits.",
  },
  sections: [
    {
      id: "responsable",
      title: "1. Responsable du traitement",
      blocks: [
        `Le responsable du traitement des données collectées sur ce site est ${SITE.legalName}.`,
        ...EDITEUR,
        `Pour toute question relative à vos données : ${CONTACT_RGPD}.`,
      ],
    },
    {
      id: "donnees",
      title: "2. Données collectées et méthodes de collecte",
      blocks: [
        "Nous ne collectons que les données strictement utiles, directement auprès de vous :",
        {
          list: [
            "Formulaire de contact : nom et prénom, téléphone, objet et description de votre demande.",
            "Formulaire de candidature (emploi ou stage) : nom et prénom, e-mail, téléphone (facultatif), message de présentation et CV ou document joint.",
            "Vérification anti-robot (Google reCAPTCHA), uniquement si vous l'activez : adresse IP et informations techniques sur votre navigateur et vos interactions avec la page.",
            "Mesure d'audience (Google Analytics), uniquement avec votre accord : pages consultées, durée de visite, type d'appareil, provenance (adresse IP tronquée).",
            "Préférences de cookies : vos choix et leur date, enregistrés dans votre navigateur.",
          ],
        },
        "Les échanges par téléphone, e-mail ou WhatsApp sont régis par les conditions de ces services.",
      ],
    },
    {
      id: "finalites",
      title: "3. Finalités et bases légales",
      blocks: [
        {
          list: [
            "Répondre à vos demandes de contact, d'information ou de devis — base légale : mesures précontractuelles prises à votre demande.",
            "Étudier les candidatures et organiser le recrutement — base légale : mesures précontractuelles prises à votre demande.",
            "Protéger les formulaires contre le spam et les abus — base légale : votre consentement (activation de reCAPTCHA).",
            "Mesurer l'audience pour améliorer le site — base légale : votre consentement.",
            "Conserver la preuve de vos choix en matière de cookies — base légale : obligation légale et intérêt légitime.",
          ],
        },
        "Vos données ne sont jamais vendues ni utilisées à des fins de prospection commerciale sans votre accord.",
      ],
    },
    {
      id: "conservation",
      title: "4. Durées de conservation",
      blocks: [
        {
          list: [
            "Demandes de contact et de devis : 3 ans à compter du dernier échange, puis suppression.",
            "Candidatures non retenues : 2 ans au maximum, sauf demande de suppression anticipée de votre part.",
            "Candidatures retenues : versées au dossier du personnel.",
            "Choix de cookies : 13 mois, après quoi votre accord vous est redemandé.",
            "Statistiques d'audience : 14 mois au maximum (réglage Google Analytics).",
          ],
        },
        "[À COMPLÉTER : confirmer ces durées avec la direction]",
      ],
    },
    {
      id: "destinataires",
      title: "5. Destinataires et sous-traitants",
      blocks: [
        "Vos données sont destinées aux seules personnes habilitées de GIEEBI GABON (direction, service commercial, ressources humaines pour les candidatures). Pour fonctionner, le site fait appel aux prestataires suivants :",
        {
          list: [
            "EmailJS — acheminement des messages des formulaires vers nos boîtes e-mail.",
            "Google (Gmail) — réception et stockage des messages.",
            "Google reCAPTCHA — vérification anti-robot (si vous l'activez).",
            "Google Analytics — mesure d'audience (si vous l'acceptez).",
            "[À COMPLÉTER : hébergeur du site]",
          ],
        },
      ],
    },
    {
      id: "transferts",
      title: "6. Transferts hors du Gabon",
      blocks: [
        "Ces prestataires peuvent traiter les données hors du Gabon, notamment aux États-Unis et dans l'Union européenne. Ces transferts sont encadrés par les garanties contractuelles proposées par chaque prestataire (clauses contractuelles types de la Commission européenne pour Google). Vous pouvez obtenir des informations sur ces garanties en nous écrivant.",
      ],
    },
    {
      id: "droits",
      title: "7. Vos droits",
      blocks: [
        "Vous disposez à tout moment des droits suivants sur vos données :",
        {
          list: [
            "droit d'accès et de copie ;",
            "droit de rectification ;",
            "droit à l'effacement ;",
            "droit d'opposition et de limitation du traitement ;",
            "droit à la portabilité (visiteurs de l'Union européenne) ;",
            "droit de retirer votre consentement à tout moment (cookies, reCAPTCHA), sans effet sur les traitements déjà réalisés.",
          ],
        },
      ],
    },
    {
      id: "exercice",
      title: "8. Exercer vos droits",
      blocks: [
        `Écrivez à ${CONTACT_RGPD} (ou à ${RECRUTEMENT} pour une candidature) en précisant votre demande. Nous répondons dans un délai d'un mois. Une pièce d'identité peut être demandée en cas de doute raisonnable sur votre identité.`,
        "Si vous estimez que vos droits ne sont pas respectés, vous pouvez saisir la Commission nationale pour la protection des données à caractère personnel (CNPDCP) au Gabon, ou l'autorité de protection des données de votre pays de résidence dans l'Union européenne (en France : la CNIL).",
      ],
    },
    {
      id: "cookies",
      title: "9. Cookies et traceurs",
      blocks: [
        "Lors de votre première visite, un bandeau vous permet d'accepter, de refuser ou de personnaliser les cookies. Refuser est aussi simple qu'accepter, et aucun cookie facultatif n'est déposé avant votre choix.",
        {
          list: [
            "Cookie nécessaire (toujours actif) : « gieebi_consent », qui mémorise vos choix pendant 13 mois.",
            "Fonctionnels (sur accord) : Google reCAPTCHA, chargé uniquement sur la page Contact pour protéger les formulaires.",
            "Mesure d'audience (sur accord) : Google Analytics (cookies « _ga » et « _ga_* », 13 mois au maximum).",
          ],
        },
        "Le site n'utilise aucun cookie publicitaire ni de ciblage marketing. Vous pouvez modifier vos choix à tout moment avec le bouton ci-dessous.",
      ],
      action: "cookie-preferences",
    },
    {
      id: "securite",
      title: "10. Sécurité",
      blocks: [
        "Le site est servi exclusivement en HTTPS, avec des en-têtes de sécurité restreignant les contenus autorisés. Les messages des formulaires sont transmis de manière chiffrée et l'accès aux boîtes de réception est réservé aux personnes habilitées.",
      ],
    },
    {
      id: "maj",
      title: "11. Modifications",
      blocks: [
        "Cette politique peut évoluer, notamment en cas de nouveau service ou de changement réglementaire. La date de dernière mise à jour figure en haut de cette page.",
      ],
    },
  ],
};

export const TERMS: LegalDoc = {
  path: "/conditions-generales",
  updated: UPDATED,
  page: {
    num: "§2",
    eyebrow: "Mentions légales",
    title: "Conditions générales d'utilisation",
    intro:
      "Les règles d'utilisation du site de GIEEBI GABON, les mentions légales de l'éditeur et les responsabilités de chacun.",
    metaTitle: "Conditions générales d'utilisation et mentions légales | GIEEBI GABON",
    metaDescription:
      "Mentions légales et conditions générales d'utilisation du site de GIEEBI GABON : accès, propriété intellectuelle, responsabilités, droit applicable.",
  },
  sections: [
    { id: "editeur", title: "1. Éditeur du site", blocks: EDITEUR },
    {
      id: "objet",
      title: "2. Objet du site",
      blocks: [
        "Ce site présente l'entreprise GIEEBI GABON, ses métiers (travaux en eau, électricité haute et basse tension, bâtiment tous corps d'état), ses réalisations, son équipe et ses agences au Gabon. Il permet de contacter l'entreprise et de déposer une candidature.",
        "Le site ne permet ni commande ni paiement en ligne : aucune condition générale de vente ne s'y applique. Les devis et prestations font l'objet de documents contractuels distincts.",
      ],
    },
    {
      id: "acces",
      title: "3. Conditions d'accès",
      blocks: [
        "Le site est accessible gratuitement à toute personne disposant d'un accès à Internet. Les frais de connexion et d'équipement restent à la charge de l'utilisateur. L'utilisation du site vaut acceptation des présentes conditions.",
      ],
    },
    {
      id: "utilisation",
      title: "4. Utilisation du site",
      blocks: [
        "L'utilisateur s'engage à :",
        {
          list: [
            "fournir des informations exactes dans les formulaires ;",
            "ne pas envoyer de contenu illicite, injurieux, diffamatoire ou portant atteinte aux droits de tiers ;",
            "ne pas tenter de perturber le fonctionnement du site ni d'en contourner les protections (anti-robot, sécurité) ;",
            "ne pas utiliser les coordonnées publiées à des fins de prospection non sollicitée.",
          ],
        },
      ],
    },
    {
      id: "responsabilite",
      title: "5. Responsabilités",
      blocks: [
        "GIEEBI GABON veille à l'exactitude des informations publiées, sans pouvoir garantir qu'elles soient complètes ou exemptes d'erreurs. Les informations présentées sont indicatives et ne constituent pas une offre contractuelle.",
        "GIEEBI GABON ne saurait être tenue responsable des dommages résultant d'une utilisation non conforme du site, d'une interruption de service, d'un virus ou d'une intrusion malgré les mesures de sécurité mises en place.",
      ],
    },
    {
      id: "propriete",
      title: "6. Propriété intellectuelle",
      blocks: [
        "Les textes, photographies, logos, la marque GIEEBI GABON, la charte graphique et les animations du site sont la propriété de GIEEBI GABON ou de leurs auteurs. Toute reproduction, représentation ou adaptation, totale ou partielle, sans autorisation écrite préalable est interdite.",
        "Contour cartographique du Gabon : geoBoundaries (licence CC BY 4.0).",
      ],
    },
    {
      id: "disponibilite",
      title: "7. Disponibilité du service",
      blocks: [
        "Le site est en principe accessible en permanence. Il peut être interrompu pour maintenance, mise à jour ou en cas de force majeure, sans préavis ni indemnité.",
      ],
    },
    {
      id: "liens",
      title: "8. Liens externes",
      blocks: [
        "Le site contient des liens vers des services tiers (Google Maps, WhatsApp, réseaux sociaux). GIEEBI GABON n'exerce aucun contrôle sur ces sites et décline toute responsabilité quant à leur contenu et à leur politique de confidentialité.",
      ],
    },
    {
      id: "donnees",
      title: "9. Protection des données",
      blocks: [
        "Le traitement de vos données personnelles est décrit dans la politique de confidentialité, accessible en bas de chaque page.",
      ],
    },
    {
      id: "modification",
      title: "10. Modification des conditions",
      blocks: [
        "GIEEBI GABON peut modifier les présentes conditions à tout moment. La version applicable est celle en ligne au moment de la consultation ; sa date figure en haut de la page.",
      ],
    },
    {
      id: "droit",
      title: "11. Droit applicable",
      blocks: [
        "Les présentes conditions sont régies par le droit gabonais. À défaut de règlement amiable, tout litige relève des juridictions compétentes de Libreville.",
      ],
    },
    {
      id: "contact",
      title: "12. Contact",
      blocks: [`Pour toute question : ${CONTACT_RGPD} · ${PHONE}.`],
    },
  ],
};
