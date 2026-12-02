# Rapport d'audit et d'optimisation — site GIEEBI GABON

*Date : 2 décembre 2026 · Périmètre : les 19 points du cahier des charges « Optimisation complète du site web »*

**Statuts utilisés**
- **TERMINÉ** : fait et vérifié.
- **PARTIEL** : fait, mais une configuration ou une vérification reste à faire.
- **BLOQUÉ** : il faut une information ou une décision externe.

---

## 1. Architecture initiale (constatée)

Le cahier des charges suppose une architecture **React + Vite + Node.js/Express**. Le projet réel est différent :

| Couche | Constat |
|---|---|
| Frontend | React 19, **React Router 7 en mode framework**, Vite 8, TypeScript 6 |
| Rendu | **Pré-rendu statique** : chaque page est générée en HTML au build (`ssr: false` + `prerender`), puis React prend le relais dans le navigateur |
| Backend | **Aucun.** Pas de Node/Express, pas de base de données, pas d'API interne |
| Formulaires | Envoi direct depuis le navigateur via **EmailJS**, avec reCAPTCHA v2 vérifié par EmailJS |
| Hébergement | Fichiers statiques (`build/client`). Configs présentes pour **Apache/LiteSpeed** (`public/.htaccess`, plateforme N0C), **Netlify** et **Vercel** |
| Animations | GSAP, Lenis, canvas (foudre, effets métiers) |

**Pourquoi aucun backend Express n'a été créé.** Le site est entièrement statique. Les seules données envoyées sont celles des formulaires, et EmailJS les traite côté serveur : la clé secrète reCAPTCHA est vérifiée chez EmailJS, jamais dans le navigateur.

Ajouter Express imposerait un hébergement Node.js, un nouveau déploiement et un service à maintenir. C'est une décision d'architecture qui revient à l'entreprise (voir §14). Le cahier des charges interdit aussi de « reconstruire le site » et d'« installer des dépendances inutiles ».

## 2. Technologies et versions

| Composant | Version |
|---|---|
| React / React DOM | 19.3 |
| React Router (+ `@react-router/dev`) | 7.18 |
| Vite | 8.3 |
| TypeScript | 6.0 |
| Zod / react-hook-form | 4.6 / 7.92 |
| GSAP / Lenis | 3.15 / 1.3 |
| EmailJS (`@emailjs/browser`) | ajouté pendant le projet |
| Node.js (outillage) | version locale de la machine |

## 3. État de sécurité initial

**Déjà en place (bon niveau) :**
- redirection HTTP → HTTPS en 301 ;
- HSTS (sans `includeSubDomains`, à juste titre) ;
- en-têtes `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` ;
- CSP appliquée, plus une CSP stricte en mode « observation » ;
- `security.txt` ;
- cache long sur les fichiers hachés.

**Aucun secret** dans le code ni dans le JavaScript publié. Le bundle a été scanné : une seule occurrence de « password », qui est une liste interne de React.

## 4. Problèmes détectés

| # | Problème | Gravité | Suite donnée |
|---|---|---|---|
| P1 | La CSP de `.htaccess` (`connect-src 'self'`, pas de `frame-src`) **bloquait EmailJS et reCAPTCHA** en production : les formulaires auraient échoué | Critique | Corrigé |
| P2 | `team.ts` pointait vers une image inexistante (`/images/equipe/de-cut.webp`) | Moyenne | Corrigé |
| P3 | 13 photos PNG de 1 à 4 Mo (38 Mo au total) | Élevée | Corrigé (−91 %) |
| P4 | Pas de `robots.txt`, de `sitemap.xml`, d'image de partage, de pages légales ni de gestion des cookies | Élevée | Corrigé |
| P5 | Contraste insuffisant dans la section « Déclaration » (1,55:1) | Moyenne | Corrigé (3,25:1) |
| P6 | Nom accessible du logo du menu différent du texte visible (WCAG 2.5.3) | Faible | Corrigé |
| P7 | `.env.example` contenait de vraies valeurs | Faible | Vidé (les valeurs restent dans `.env`) |
| P8 | Liens réseaux sociaux génériques (accueil de facebook.com, youtube.com, tiktok.com) | Moyenne | **Restant** : il faut les vraies adresses |
| P9 | Le domaine `www.gieebi.com` sert encore l'ancien site (pages en 404) | Info | Sera résolu par le déploiement |

## 5. Les 19 fonctionnalités

### Module A — Sécurité et conformité

| # | Fonctionnalité | Statut | Détail |
|---|---|---|---|
| 01 | Politique de confidentialité | **PARTIEL** | Page `/politique-de-confidentialite` : 11 sections (responsable, données, finalités, bases légales, durées, destinataires, transferts, droits, exercice, cookies, sécurité, date). Cadre : loi gabonaise 001/2011 (CNPDCP) et RGPD pour les visiteurs européens. Pré-rendue, avec métadonnées SEO et sommaire accessible. **Reste** : compléter les mentions surlignées `[À COMPLÉTER]` (RCCM, NIF, capital, représentant légal, hébergeur) et faire valider par un juriste. |
| 02 | Conditions générales d'utilisation | **PARTIEL** | Page `/conditions-generales` (avec mentions légales) : 12 sections. Pas de CGV, car le site ne vend rien en ligne (c'est indiqué dans la page). **Reste** : mêmes compléments et même validation que pour le 01. |
| 03 | Sortir les clés secrètes | **TERMINÉ** | Audit : seules des valeurs publiques sont en `VITE_*` (clé publique EmailJS, identifiants service/modèle, clé de site reCAPTCHA). La clé secrète reCAPTCHA reste chez EmailJS. `.env.example` vidé et documenté. `.gitignore` couvre maintenant `.env.*` sauf `.env.example`. Aucune clé n'a été exposée publiquement, donc rien à renouveler. Le projet n'est pas un dépôt git. |
| 04 | Forcer HTTPS | **PARTIEL** | Redirection 301 et HSTS déjà présents dans `.htaccess`. **CSP corrigée** pour autoriser uniquement EmailJS, reCAPTCHA et Google Analytics (P1). Helmet / `trust proxy` ne s'appliquent pas (pas d'Express). **Reste** : vérifier sur le serveur de production (certificat, redirection, en-têtes) après déploiement. |
| 05 | Consentement aux cookies | **PARTIEL** | Bandeau avec 3 boutons (Tout refuser / Personnaliser / Tout accepter), « refuser » aussi visible qu'« accepter ». Préférences par catégorie (nécessaires toujours actifs, fonctionnels = reCAPTCHA, mesure d'audience = GA4). Choix stocké 13 mois dans un cookie first-party avec sa date, puis redemandé. Bouton « Modifier mes choix de cookies » dans la politique de confidentialité (section Cookies), accessible depuis le lien du pied de page. **Rien de facultatif n'est chargé avant accord** : GA n'est injecté qu'après acceptation, et reCAPTCHA ne se charge qu'avec le consentement « fonctionnels » (sinon un bouton d'activation apparaît dans le formulaire). Le retrait du consentement efface les cookies `_ga`. Pas de catégorie « marketing », car il n'existe aucun traceur marketing. **Reste** : tests manuels en navigateur (§11). |

### Module B — SEO technique

| # | Fonctionnalité | Statut | Détail |
|---|---|---|---|
| 06 | Titres et descriptions meta | **TERMINÉ** | Centralisé dans `buildMeta()` (`src/lib/seo.ts`) : title, description, robots, canonical, Open Graph, Twitter. Vérifié dans le HTML pré-rendu : présent sans JavaScript, et 9 titres distincts. Le pré-rendu existant règle déjà la limite SEO d'une SPA. |
| 07 | Open Graph et image de partage | **TERMINÉ** | `public/images/og-image.jpg` (1200 × 630, 38 Ko) générée à partir du logo officiel et des couleurs du site. URLs absolues, `summary_large_image`. À contrôler avec le Facebook Sharing Debugger après déploiement. |
| 08 | Sitemap et robots.txt | **TERMINÉ** | `robots.txt` statique (CSS et JS non bloqués). `sitemap.xml` **généré automatiquement à chaque build** à partir des pages pré-rendues, en excluant la 404 et les pages `noindex` : 8 URL. Les deux répondent en 200. À soumettre dans Google Search Console. |
| 09 | Textes alternatifs | **TERMINÉ** | 11 balises `<img>` auditées : photos décrites (galerie, RSE, portraits « Portrait : nom »), logos décoratifs en `alt=""` dans des liens nommés, logos partenaires avec leur nom. Lighthouse : aucun défaut. |

### Module C — Performance et accessibilité

| # | Fonctionnalité | Statut | Détail |
|---|---|---|---|
| 10 | Optimisation des images | **TERMINÉ** | 13 PNG convertis en WebP (largeur max. 1600 px) : **38,3 Mo → 3,5 Mo**. Originaux conservés dans `originals/` (hors site, ignoré par git). Variantes 800 px plus `srcset`/`sizes` pour les mobiles (galerie, RSE). Lazy loading conservé, logo du hero en `fetchpriority="high"`. Script réutilisable : `npm run images`. |
| 11 | Audit de vitesse | **PARTIEL** | Mesures Lighthouse 12 réelles (§12). Accueil : LCP 6,9 → **4,2 s**, poids 1 134 → **465 Ko**, CLS 0. Le découpage du code par page est déjà assuré par React Router. **L'objectif LCP ≤ 2,5 s n'est pas atteint** : l'intro animée masque l'en-tête jusqu'au démarrage de JavaScript, et les animations (GSAP, canvas) pèsent sur le thread principal. Aller plus loin oblige à modifier l'intro, donc l'identité visuelle : décision à prendre (§14). |
| 12 | Contraste et accessibilité (WCAG 2.2 AA) | **PARTIEL** | Corrigé : contraste de la Déclaration (P5) et nom accessible du logo (P6). Lighthouse Accessibilité : **100/100** sur les 4 pages testées. Fenêtres (cookies, Histoire) en `<dialog>` natif, donc focus piégé et Échap gérés. Focus visible sur tous les nouveaux contrôles. **Reste** : un audit manuel (clavier complet, lecteur d'écran). L'outil automatique ne couvre qu'une partie des critères WCAG. |
| 13 | Responsive | **PARTIEL** | Nouveaux composants conçus pour mobile (bandeau, préférences, pages légales en une colonne sous 860 px, boutons ≥ 44 px). **Non testé visuellement** aux 7 largeurs demandées (320 → 1440 px) : test manuel à faire. |
| 14 | Page 404 | **TERMINÉ** | Page existante (style du site, animation) complétée par un bouton « Page précédente ». **Vrai statut 404 vérifié** sur `/page-qui-nexiste-pas` et `/services/xyz`. Configuration présente pour Apache (`ErrorDocument`), Netlify (`_redirects`) et le serveur de prévisualisation. |
| 15 | Liens cassés | **PARTIEL** | Script `npm run check:links`, **lancé à chaque build** : 0 lien interne cassé, et le build échoue s'il en apparaît un. Liens externes testés : WhatsApp, Google Maps, Facebook, TikTok en 200. YouTube non vérifiable par l'outil (réponse trop volumineuse, problème d'outil et non de lien). **Restant** : P8 (adresses réelles des réseaux) et P9 (ancien site en ligne). |

### Module D — Formulaires et anti-spam

| # | Fonctionnalité | Statut | Détail |
|---|---|---|---|
| 16 | Validation front et back | **PARTIEL** | Navigateur : Zod (champs obligatoires, e-mail, téléphone, **longueurs max.** ajoutées : nom 100, objet 150, message 5000, e-mail 254), CV PDF/Word ≤ 5 Mo, messages d'erreur liés aux champs, bouton désactivé pendant l'envoi et avant le chargement de JavaScript, écran de confirmation. **Pas de validation serveur propre** : il n'y a pas de serveur. EmailJS impose ses propres limites. **Bloquant pour aller plus loin** : décision backend (§14). |
| 17 | Anti-spam | **PARTIEL** | reCAPTCHA v2 **vérifié côté serveur par EmailJS** (clé secrète jamais exposée), champ pot de miel, délai de 60 s entre deux envois. Turnstile non retenu : EmailJS ne vérifie nativement que reCAPTCHA. **Reste** : activer « Use reCAPTCHA V2 verification » dans les 2 modèles EmailJS. Pas de limitation de débit propre au site (EmailJS limite de son côté). |

### Module E — Analytics et conversion

| # | Fonctionnalité | Statut | Détail |
|---|---|---|---|
| 18 | Mesure d'audience | **PARTIEL** | **GA4 retenu** plutôt que Matomo : gratuit, sans serveur à héberger, adapté à une PME gabonaise. Matomo demanderait un hébergement PHP/MySQL ou une offre payante. GA4 est chargé **uniquement après consentement**, IP anonymisée, signaux publicitaires refusés. Événements : `page_view` (sans doublon), `phone_click`, `email_click`, `whatsapp_click`, `contact_click`, `service_view`, `form_submit`, `quote_request`. **Aucune donnée personnelle envoyée.** **Reste** : créer la propriété GA4 et renseigner `VITE_GA_MEASUREMENT_ID`. Sans cet identifiant, rien n'est chargé. |
| 19 | Appels à l'action | **TERMINÉ** | Audit : chaque page a déjà un CTA dans le hero et une bande d'appel à l'action finale au texte différent ; plus le menu « Contact », le bouton WhatsApp flottant et les contacts du pied de page. Toutes les destinations sont valides (vérifié par le script de liens). Aucun bouton ajouté, pour ne pas les multiplier. Les clics vers Contact, téléphone, e-mail et WhatsApp sont maintenant mesurés. |

## 6. Fichiers créés

| Fichier | Rôle |
|---|---|
| `src/routes/politique-de-confidentialite.tsx`, `src/routes/conditions-generales.tsx` | Routes des pages légales |
| `src/data/legal.ts` | Contenu juridique, facile à modifier |
| `src/components/sections/LegalPage.tsx` + `.css` | Mise en page des documents juridiques |
| `src/lib/consent.ts` | Consentement : stockage, catégories, API `hasConsent()` |
| `src/components/layout/CookieBanner.tsx` + `.css` | Bandeau et fenêtre de préférences |
| `src/lib/analytics.ts`, `src/components/layout/Analytics.tsx` | GA4 piloté par le consentement, événements |
| `src/lib/formGuard.ts` | Longueurs max. et délai entre envois |
| `src/lib/images.ts`, `src/data/image-variants.json` | `srcset` automatique |
| `scripts/optimize-images.mjs` | Conversion WebP, variantes 800 px, image de partage |
| `scripts/generate-sitemap.mjs` | Sitemap automatique |
| `scripts/check-links.mjs` | Audit des liens |
| `public/robots.txt`, `public/images/og-image.jpg` | SEO |
| 13 `.webp` + 11 variantes `-800.webp` | Images optimisées |
| `originals/` | Sauvegarde des images d'origine |

## 7. Fichiers modifiés

- `public/.htaccess` : CSP (EmailJS, reCAPTCHA, GA4), compression XML/JSON/TXT, cache des images.
- `react-router.config.ts`, `src/routes.ts` : nouvelles pages pré-rendues.
- `src/lib/seo.ts` : robots, image de partage, carte Twitter large.
- `src/components/ui/Recaptcha.tsx` : chargement soumis au consentement.
- `src/components/sections/DevisForm.tsx`, `MessageForm.tsx` : longueurs max., délai entre envois, événements.
- `src/components/layout/Footer.tsx` + `.css` : liens légaux.
- `src/layouts/RootLayout.tsx` : bandeau cookies et mesure d'audience.
- `src/components/layout/Nav.tsx` : nom accessible du logo.
- `src/components/sections/Declaration.tsx` : contraste.
- `src/components/sections/Gallery.tsx`, `Rse.tsx` : `srcset`.
- `src/routes/not-found.tsx`, `PageHero.css`, `src/data/site.ts` : bouton « Page précédente ».
- `src/data/realisations.ts`, `rse.ts`, `team.ts` : chemins WebP et image cassée corrigée.
- `scripts/serve.mjs` : compression gzip, types XML/TXT.
- `package.json` : scripts `images` et `check:links` ; le build génère le sitemap et contrôle les liens.
- `.env.example`, `.gitignore`, `src/vite-env.d.ts`.

## 8. Dépendances ajoutées

| Paquet | Type | Raison |
|---|---|---|
| `sharp` | devDependency | Conversion et redimensionnement des images (outillage uniquement, absent du site publié) |

Aucune autre dépendance n'a été ajoutée : pas de `react-helmet-async` (React Router gère les meta), ni Helmet, ni Express. `npm install` a signalé des avis `npm audit` : à examiner avec `npm audit`.

## 9. Variables d'environnement

Toutes sont **publiques**, car elles sont intégrées au JavaScript.

| Variable | État dans `.env` | Rôle |
|---|---|---|
| `VITE_EMAILJS_PUBLIC_KEY` | **vide** | Clé publique EmailJS (obligatoire pour envoyer) |
| `VITE_EMAILJS_SERVICE_CONTACT` / `_TEMPLATE_CONTACT` | **vides** | Formulaire de contact |
| `VITE_EMAILJS_SERVICE_RECRUTEMENT` / `_TEMPLATE_RECRUTEMENT` | remplies | Formulaire de candidature |
| `VITE_RECAPTCHA_SITE_KEY` | remplie | Case anti-robot |
| `VITE_GA_MEASUREMENT_ID` | **vide** | GA4 (vide = désactivé) |

Les mêmes variables doivent être déclarées chez l'hébergeur si le build y est fait, puis le site doit être reconstruit.

## 10. Services externes à configurer

1. **EmailJS** :
   - Public Key ;
   - service et modèle « contact » ;
   - **cocher reCAPTCHA V2 et coller la clé secrète dans les 2 modèles** ;
   - pièce jointe `cv` dans le modèle recrutement.

   Procédure détaillée : `recaptcha.md`.
2. **Google reCAPTCHA** : ajouter le domaine de production à la liste des domaines autorisés.
3. **Google Analytics 4** : créer la propriété, obtenir `G-XXXXXXX` et définir la conservation des données à 14 mois.
4. **Google Search Console** : valider le domaine et soumettre `https://www.gieebi.com/sitemap.xml`.

## 11. Tests exécutés

| Test | Résultat |
|---|---|
| `npm run build` complet : typage TypeScript, ESLint, pré-rendu de 9 pages, sitemap, liens | Réussi |
| Métadonnées présentes dans le HTML pré-rendu (page Contact inspectée) | Réussi : 18 balises, titres uniques |
| Scan du JavaScript publié à la recherche de secrets | Réussi : aucun |
| Statuts HTTP (serveur de prévisualisation) : pages, robots, sitemap, image de partage, WebP | 200 |
| Pages inexistantes `/page-qui-nexiste-pas`, `/services/xyz` | **404** |
| Liens internes (toutes les pages construites) | 0 cassé |
| Liens externes | voir n° 15 |
| Lighthouse mobile, 4 pages, avant et après | voir §12 |

**Non exécutés.** À faire manuellement : Playwright n'est pas installé, et ces tests demandent des interactions réelles.

- Refus des cookies : vérifier dans l'onglet Réseau que ni GA ni reCAPTCHA ne se chargent.
- Acceptation, puis modification des préférences.
- Envoi réel d'un formulaire valide, d'un formulaire invalide, et blocage d'un envoi sans reCAPTCHA. Il faut d'abord compléter les identifiants EmailJS.
- Navigation au clavier et au lecteur d'écran.
- Affichage aux 7 largeurs d'écran, sur un vrai smartphone.
- Vérification des en-têtes et du HTTPS **sur le serveur de production**.

## 12. Résultats de performance (Lighthouse 12, mobile simulé, serveur local)

| Page | Perf. | Access. | Bonnes prat. | SEO | LCP | CLS | TBT | Poids |
|---|---|---|---|---|---|---|---|---|
| `/` avant | 43 | 96 | 100 | 100 | 6,9 s | 0 | 800 ms | 1 134 Ko |
| `/` après | **57** | **100** | 100 | 100 | **4,2 s** | 0 | 920 ms | **465 Ko** |
| `/contact` avant | 52 | 100 | 100 | 100 | 6,8 s | 0,002 | 370 ms | — |
| `/contact` après | **63** | 100 | 100 | 100 | **4,2 s** | 0,002 | 580 ms | 402 Ko |
| `/realisations` après | 60 | 100 | 100 | 100 | 4,1 s | 0,002 | 870 ms | 1 309 Ko |
| `/politique-de-confidentialite` après | 73 | 100 | 100 | 100 | 3,6 s | 0,004 | 430 ms | 348 Ko |

**Limites de ces mesures :**
- La mesure « avant » a été faite sans compression gzip. Le serveur de prévisualisation compresse maintenant, comme la production, donc une partie du gain vient de là.
- Le TBT varie d'une mesure à l'autre.
- Ce sont des mesures de laboratoire : les valeurs terrain (PageSpeed Insights / CrUX) ne seront disponibles qu'après la mise en ligne.
- **INP** n'est pas mesurable en laboratoire.

## 13. Problèmes restants

1. **LCP ~4 s sur mobile** (objectif 2,5 s) : l'intro animée attend JavaScript pour afficher l'en-tête, et le thread principal est chargé par les animations.
2. **Pas de validation ni de limitation de débit côté serveur propres au site** : tout repose sur EmailJS.
3. **Mentions légales incomplètes** (`[À COMPLÉTER]`).
4. **Adresses réelles des réseaux sociaux** et liens Google Maps des agences d'Oyem, Port-Gentil et Moanda manquants.
5. Tests manuels du §11 non réalisés.

## 14. Décisions à prendre

| Sujet | Options | Recommandation |
|---|---|---|
| **Backend Express** (validation serveur, limitation de débit, Turnstile) | A. Garder EmailJS (actuel). B. Créer une petite API Node/Express (`POST /api/contact`) hébergée en Node.js, qui valide avec les mêmes schémas Zod, vérifie le captcha, limite le débit et envoie par SMTP | A suffit pour un site vitrine. B si le volume de spam ou les exigences de conformité le justifient, ce qui demande un hébergement Node.js. |
| **Intro animée vs LCP** | Afficher l'en-tête et le logo immédiatement, et animer seulement les éléments secondaires | Gain probable de 1 à 2 s de LCP, mais cela modifie l'effet d'entrée actuel. |

## 15. Actions manuelles nécessaires

1. Compléter `src/data/legal.ts` (`[À COMPLÉTER]`) et faire relire par un juriste.
2. Compléter `.env` : Public Key EmailJS, service et modèle contact, identifiant GA4.
3. Configurer EmailJS (§10), notamment la **clé secrète reCAPTCHA dans les deux modèles**.
4. Renseigner les vraies URL Facebook / YouTube / TikTok (`src/data/site.ts`, `SOCIALS`) et les `mapUrl` manquants (`src/data/agences.ts`).
5. Après déploiement : Search Console + sitemap, Facebook Sharing Debugger, PageSpeed Insights, vérification des en-têtes (securityheaders.com).
6. Faire les tests manuels du §11.

## 16. Déploiement

1. `npm install` puis `npm run build`. Le build échoue si le typage, le lint ou un lien interne échoue.
2. Publier **le contenu de `build/client/`**, fichiers cachés compris (`.htaccess`, `.well-known/`).
3. Sur Apache/LiteSpeed : `.htaccess` gère HTTPS, HSTS, CSP, la 404, la compression et le cache.
4. Sur Netlify ou Vercel : les fichiers de configuration existent, mais **la CSP et les en-têtes de sécurité ne sont définis que dans `.htaccess`**. Il faudrait les reporter (`_headers` / `vercel.json`) en cas de changement d'hébergeur.
5. Pour ré-optimiser de nouvelles photos : les déposer dans `public/images/…`, lancer `npm run images`, puis remplacer leur extension par `.webp` dans `src/data`.

Aucun déploiement n'a été effectué.
