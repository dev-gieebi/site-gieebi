# Pourquoi « L'envoi n'a pas abouti » — ce qui manque et comment le corriger

Les deux formulaires de la page Contact envoient les mails avec **EmailJS** :

| Formulaire | Arrive sur | Lignes du `.env` utilisées |
|---|---|---|
| Nous écrire (contact) | gieebi.contact@gmail.com | `PUBLIC_KEY` + `SERVICE_CONTACT` + `TEMPLATE_CONTACT` |
| Rejoignez nos équipes (recrutement) | recrutement@gieebi.com | `PUBLIC_KEY` + `SERVICE_RECRUTEMENT` + `TEMPLATE_RECRUTEMENT` |

> Le fichier `src/vite-env.d.ts` n'est qu'une **liste de noms** pour le code. Il contient déjà
> le contact **et** le recrutement : il n'y a rien à y ajouter. Les vraies valeurs vont dans `.env`.

---

## Ce qui manque (état actuel du `.env`)

| Ligne | État | Conséquence |
|---|---|---|
| `VITE_EMAILJS_PUBLIC_KEY` | ❌ **VIDE** | **Les deux formulaires échouent.** Le site s'arrête avant même d'envoyer. C'est la cause principale. |
| `VITE_EMAILJS_TEMPLATE_CONTACT` | ❌ **FAUX** : contient l'identifiant du **service** (`service_…`) au lieu de celui du **modèle** (`template_…`) | Le formulaire de contact échoue même avec la clé publique. |
| `VITE_EMAILJS_SERVICE_CONTACT` | ✅ rempli | — |
| `VITE_EMAILJS_SERVICE_RECRUTEMENT` | ✅ rempli | — |
| `VITE_EMAILJS_TEMPLATE_RECRUTEMENT` | ✅ rempli | — |
| `VITE_RECAPTCHA_SITE_KEY` | ✅ rempli | — |

Le reste (le code des formulaires, les autorisations du serveur dans `.htaccess`) est déjà en place.

---

## Étapes pour corriger

### Étape 1 — Copier la clé publique EmailJS

1. Va sur <https://dashboard.emailjs.com> et connecte-toi.
2. Menu **Account** → onglet **General** → **Public Key**.
3. Copie-la dans `.env` :

```env
VITE_EMAILJS_PUBLIC_KEY=ta_cle_publique
```

### Étape 2 — Mettre le bon identifiant de modèle pour le contact

1. Dans EmailJS, menu **Email Templates**.
2. Ouvre le modèle du formulaire de contact (ou crée-le avec **Create New Template**).
3. Copie son **Template ID**. Il commence par `template_`, **pas** par `service_`.
4. Remplace la ligne dans `.env` :

```env
VITE_EMAILJS_TEMPLATE_CONTACT=template_xxxxxxx
```

### Étape 3 — Régler le modèle de contact dans EmailJS

Dans le modèle de contact, onglet **Content** :

- **To Email** : `{{to_email}}`
- **Reply To** : `{{reply_to}}` (le bouton « Répondre » écrira ainsi au visiteur)
- **Subject** : par exemple `Nouveau message du site : {{subject}}`
- **Corps du mail** :

```
Nom : {{name}}
E-mail : {{email}}
Téléphone : {{phone}}
Objet : {{subject}}

Message :
{{message}}
```

Puis clique sur **Save**.

### Étape 4 — Vérifier le modèle de recrutement dans EmailJS

Dans le modèle de recrutement :

- **To Email** : `{{to_email}}`. Si l'ancienne adresse `gieebigab.recrutement@gmail.com` est écrite à la main, remplace-la.
- **Reply To** : `{{email}}`
- **Corps du mail** : `{{name}}`, `{{email}}`, `{{phone}}`, `{{subject}}`, `{{message}}`
- **Pièce jointe (CV)** : onglet **Attachments** → **Add Attachment** → type **Form File Attachment** →
  nom du paramètre : `cv`.
  ⚠️ L'envoi de pièces jointes demande une **offre payante** EmailJS. Avec l'offre gratuite,
  les candidatures avec CV échoueront.

Puis clique sur **Save**.

### Étape 5 — Activer reCAPTCHA dans les deux modèles

Dans **chaque** modèle → onglet **Settings** → **Use reCAPTCHA V2** → colle la **clé secrète**
Google (celle de <https://www.google.com/recaptcha/admin>, **pas** la clé de site) → **Save**.

Dans la console Google reCAPTCHA, vérifie aussi que le **domaine du site** est dans la liste des
domaines (en plus de `localhost`). Sinon la case « Je ne suis pas un robot » ne marche pas en ligne.

### Étape 6 — Vérifier les services d'envoi (Email Services)

- Le service du contact doit être connecté au compte **gieebi.contact@gmail.com**.
- Le service du recrutement doit pouvoir envoyer vers **recrutement@gieebi.com**.
- S'il y a un message « reconnect » à côté d'un service, clique dessus pour le reconnecter.

### Étape 7 — Tester en local

Le site ne lit le `.env` **qu'au démarrage** :

1. Dans le terminal : `Ctrl + C` pour arrêter le serveur.
2. Relance-le : `npm run dev`.
3. Envoie un message de test avec chaque formulaire.

### Étape 8 — Mettre à jour le site en ligne (serveur)

Les valeurs du `.env` sont **intégrées au moment du build**. Le serveur ne lit pas le `.env`.
Après avoir corrigé le `.env` :

1. Lance `npm run build`.
2. Envoie le nouveau contenu du dossier `build/client` sur le serveur, à la place de l'ancien.

Si tu ne refais pas le build, le site en ligne garde l'ancienne version sans clé publique et
affiche toujours « L'envoi n'a pas abouti ».

---

## Si ça ne marche toujours pas

1. Ouvre le site, appuie sur **F12** et va dans l'onglet **Console**.
2. Envoie le formulaire.
3. Lis le message rouge :

| Message | Cause |
|---|---|
| `EmailJS non configuré pour « contact »` | Une ligne du `.env` est vide, ou le build n'a pas été refait. |
| `The Public Key is invalid` | Mauvaise clé publique (étape 1). |
| `The template ID is invalid` / `not found` | Mauvais Template ID (étape 2). |
| `The service ID is invalid` | Mauvais Service ID dans `.env`. |
| `reCAPTCHA` / `g-recaptcha-response` | Clé secrète absente ou fausse dans EmailJS (étape 5), ou domaine absent chez Google. |
| `Attachments are not supported` / taille | Offre EmailJS gratuite ou CV trop lourd (étape 4). |
| `Refused to connect` / `Content Security Policy` | Blocage par le serveur. Préviens-moi. |
