# GIEEBI GABON — site vitrine

Site vitrine multipage de GIEEBI GABON (eau, électricité, génie civil) : React 19 + TypeScript + Vite,
React Router v7 en mode framework avec **pré-rendu statique** des 6 pages (+ 404), GSAP 3
(ScrollTrigger, SplitText) et Lenis pour le défilement doux.

## Démarrer

Prérequis : Node.js 20 ou plus récent.

```bash
npm install        # installation
npm run dev        # développement : http://localhost:5173
npm run build      # vérification TypeScript + ESLint, puis génération du site statique
npm run preview    # prévisualise le build : http://localhost:4173
```

`npm run build` échoue s'il reste une erreur TypeScript ou ESLint. Le site prêt à publier se trouve
dans **`build/client/`** : une page HTML par route (`index.html`, `services/index.html`, …,
`404/index.html`) plus le dossier `assets/`.

> `npm run preview` utilise `scripts/serve.mjs`, qui sert les pages comme Netlify, Vercel ou Apache
> (`/services` → `services/index.html`, adresse inconnue → page 404). `vite preview` ne le fait pas
> et produirait de fausses erreurs d'hydratation.

## Mise en ligne

| Hébergeur | Réglage |
|---|---|
| **Netlify** | `netlify.toml` est prêt : commande `npm run build`, dossier `build/client`. La 404 est gérée par `public/_redirects`. |
| **Vercel** | `vercel.json` est prêt (`cleanUrls`). Les routes inconnues tombent sur la 404. |
| **LWS / Apache** | Lancer `npm run build`, puis envoyer **le contenu** de `build/client/` à la racine du site (FTP). `public/.htaccess` (copié dans le build) déclare la 404 et le cache. |

### Formulaires (page Contact)

La page Contact propose **deux formulaires**, chacun avec son bouton (« Nous contacter » et
« Rejoignez-nous »). Les deux sont envoyés par EmailJS vers **gieebi.contact@gmail.com**
(`VITE_EMAILJS_SERVICE_CONTACT` / `VITE_EMAILJS_TEMPLATE_CONTACT`) :

| Formulaire | Champs | Apparition |
|---|---|---|
| `devis` (« Nous écrire ») | nom, téléphone, objet de la demande (saisie libre), description | goutte d'eau |
| `contact` (« Rejoignez nos équipes ») | nom, e-mail, téléphone (facultatif), objet (demande d'emploi ou de stage), présentation, **CV** | poutre en or |

Dans le formulaire `contact`, le champ CV (PDF ou Word, taille max. réglée par `VITE_CV_MAX_KB` selon le plan EmailJS — le plan gratuit n'accepte pas de pièce jointe) apparaît dès que l'objet est
choisi (**demande d'emploi** ou **demande de stage**) et il est obligatoire. Les objets et les
textes se règlent dans `CONTACT.message` (`src/data/site.ts`). L'adresse `/contact#contact-general`
ouvre directement le formulaire de contact ; `/contact#devis` ouvre le devis.

- **Netlify** (par défaut) : les deux formulaires, y compris le champ fichier, sont déclarés dans
  le HTML pré-rendu de `/contact`. Les demandes arrivent dans Netlify → Forms, et le CV est joint à
  la notification par e-mail (à activer dans Netlify → Forms → Notifications). Netlify limite les
  envois à 8 Mo.
- **Ailleurs** (Formspree, API Laravel…) : dans un fichier `.env`, avant `npm run build` :
  - `VITE_DEVIS_ENDPOINT=https://…` : devis envoyé en JSON `{ name, phone, subject, message }` ;
  - `VITE_CONTACT_ENDPOINT=https://…` : contact envoyé en `multipart/form-data`
    (`name, email, phone, subject, message, cv`).

## Modifier les contenus

Tous les textes sont dans **`src/data/`**, aucun n'est écrit en dur dans les composants :

| Fichier | Contenu |
|---|---|
| `site.ts` | Coordonnées, menu, accroches, chiffres, en-têtes des pages, balises SEO, formulaire, réseaux sociaux |
| `services.ts` | Les 3 métiers et leurs prestations |
| `history.ts` | Frise de l'histoire et valeurs (À propos) |
| `team.ts` | Direction et chefs d'agence. Champ `photo` : portrait dans `public/images/equipe/` (sinon monogramme). Champ `cutout` : la même photo **sur fond transparent** (PNG ou WebP) ; au survol, la tête sort du cadre. Si la photo est déjà détourée, `cutout` peut pointer vers le même fichier. Sans `cutout`, la photo bouge mais reste dans son cadre. Nom vide : la fonction sert de titre |
| `agences.ts` | Les 4 agences (adresse, e-mail, téléphones, position GPS) |
| `realisations.ts` | Photos de la galerie |
| `temoignages.ts` | Témoignages clients |
| `partenaires.ts` | Logos partenaires |
| `rse.ts` | Actions RSE |
| `gabon-shape.ts` | Tracés de la carte (fichier généré, ne pas modifier à la main) |

Les **couleurs, polices, rayons et espacements** se règlent dans `src/styles/tokens.css`.

## À remplacer avant la mise en ligne

Ces éléments sont **provisoires** :

1. **Logo** : le site utilise le logo officiel `public/logo.png` (chemin dans `SITE.logo`,
   `src/data/site.ts`) et `public/favicon.ico` pour l'onglet. Ce fichier ne fait que 107 × 104 px :
   fournissez une version plus grande (au moins 400 px, ou mieux en SVG) pour qu'il reste net sur
   les écrans haute définition. Remplacez simplement le fichier, sous le même nom.
   Le nom « G.I.E.E.B.I » s'affiche en **Abril Fatface**, la police la plus proche de celle du logo
   (`--font-brand` dans `tokens.css`).
2. **Photos de chantier** : `public/images/realisations/*.svg` sont des illustrations « plan
   technique ». Remplacez-les par des photos WebP (≈ 1600 px de large) et mettez à jour
   `src/data/realisations.ts` (chemin, texte alternatif, largeur et hauteur).
3. **Photos RSE** : `public/images/rse/*.svg`, à remplacer de la même façon (`src/data/rse.ts`).
4. **Témoignages** : les textes de `src/data/temoignages.ts` sont des modèles. Remplacez-les par
   de vrais avis clients, avec l'accord de leurs auteurs.
5. **Partenaires** : `src/data/partenaires.ts` contient des noms et logos génériques
   (« Partenaire 1 »…). Indiquez les vrais noms et logos dans `public/images/partenaires/`.
6. **Réseaux sociaux** : renseignez les liens Facebook / LinkedIn dans `SOCIALS` (`site.ts`). Les
   entrées vides sont masquées.
7. **Domaine** : `SITE.url` (`site.ts`) sert aux balises canoniques, à Open Graph et au JSON-LD.
8. **Image de partage** (Open Graph) : ajoutez `public/images/og.jpg` (1200 × 630), puis une
   balise `og:image` dans `src/lib/seo.ts`.

La carte du Gabon (`src/components/sections/GabonMap3D.tsx`, page Contact) est dessinée en SVG
à partir des frontières officielles du pays et de ses 9 provinces (`src/data/gabon-shape.ts`,
source **geoBoundaries**, licence CC BY 4.0, www.geoboundaries.org). Les points des agences sont
placés d'après leur latitude et leur longitude (`agences.ts`, qui fixe aussi leur couleur). Pour
régénérer les tracés : `scripts/build-gabon-shape.mjs`. Aucune image externe n'est chargée.

## Règle de contenu : aucune information répétée

Chaque page a ses propres sections. Seuls le menu, le pied de page, le cadre HUD, le bouton
WhatsApp et le rideau sont communs.

| Page | Sections propres |
|---|---|
| Accueil | Hero, bandeau, déclaration, aperçu des métiers (accroches `teaser`), chiffres, réalisations mises en avant (`featured: true`), témoignages, partenaires |
| Services | Détail des 3 métiers |
| Réalisations | Galerie (réalisations **non** mises en avant) |
| À propos | Histoire, valeurs (`history.ts`), politique RSE |
| Équipe | Direction et chefs d'agence |
| Contact | Téléphone / e-mail / WhatsApp, formulaire de devis, carte des agences |

L'appel à l'action de fin de page change selon la page (`CTAS` dans `site.ts`). En ajoutant du
contenu, gardez cette règle : un texte ne figure que sur une seule page.

## Effets animés

- **Effets métier** (`src/lib/metierFx.ts`) : vague pour l'Eau, impulsions de courant pour
  l'Énergie, chute de briques pour Bâtir. Ils se jouent à l'arrivée sur chaque métier (page
  Services) et au clic sur une carte métier de l'accueil : le rideau attend alors 1 s, réglable
  avec l'attribut `data-transition-delay` du lien.
- **Pluie d'objets BTP** (`src/components/fx/BtpRain.tsx`) : briques, casques, clés, marteaux,
  cônes, tuyaux, gouttes, éclairs, parpaings et niveaux tombent lentement derrière le contenu. Les
  fonds de section sont semi-transparents pour la laisser voir.
- **Carte vivante** : au survol, la surface ondule (filtre SVG de déplacement), des ondes en
  gouttes d'eau partent du curseur et la carte gonfle avec un rebond élastique. Au clic, l'onde
  est plus grande.

Tous ces effets sont coupés si le visiteur a demandé de réduire les animations.

Le script `npm run visuals` régénère les visuels provisoires. **Attention** : il écrase les
illustrations et les logos partenaires (pas le logo officiel). Ne le lancez pas après avoir déposé
les vraies photos.

## Architecture

```
src/
  root.tsx               document HTML, polices, JSON-LD
  routes.ts              déclaration des routes
  layouts/RootLayout.tsx menu, foudre, rideau, pied de page, WhatsApp (restent montés)
  routes/                home, services, realisations, a-propos, equipe, contact, not-found
  components/
    layout/              Nav, MobileMenu, Footer, PageTransition, ScrollProgress, WhatsAppButton, Page
    fx/                  LightningCanvas, CursorHalo, Grain, Magnetic, TiltCard, SplitReveal, Counter, Marquee, HudFrame
    sections/            HomeHero, PageHero, Declaration, ServicesTeaser, Metiers, Stats, History, Gallery,
                         GabonMap3D, Team, Rse, Testimonials, Partners, CtaBand, ContactCards, ContactForm
    ui/                  Button, Icons, Brand, SectionHead
  data/                  tous les contenus
  lib/                   lightning.ts (moteur), storm.tsx (useStorm), transition.tsx, gsap.ts, seo.ts
  styles/                tokens.css, global.css
```

- **Foudre** : un seul `<canvas>` (`LightningCanvas`) piloté par `useStorm()` :
  `strike(x, y)`, `arc(...)`, `strikeElement(el)`, `setMode('base' | 'eau' | 'elec' | 'gc')`.
  Le moteur (`lib/lightning.ts`) tourne hors de React, s'arrête quand rien n'est à l'écran et
  quand l'onglet est masqué.
- **Transitions** : `PageTransition` intercepte les liens internes, fait monter le rideau, change
  de route sans rechargement, remet la page en haut, puis libère l'animation d'entrée de la
  nouvelle page (`useTransitionApi().onEnter`).
- **Animations** : chaque section anime son contenu avec `useGSAP({ scope })` (nettoyage
  automatique au changement de page) et `gsap.matchMedia()` pour séparer ordinateur, mobile et
  `prefers-reduced-motion`. Les attributs `data-reveal` (fondu glissé) et `data-stagger` (cascade)
  sont pris en charge par le composant `Page`.
- **Animations réduites** : sans foudre ni défilement doux, contenus affichés directement.
