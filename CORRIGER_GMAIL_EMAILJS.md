# Corriger l'erreur « Gmail_API: Request had insufficient authentication scopes »

## L'erreur

```
POST https://api.emailjs.com/api/v1.0/email/send 412 (Precondition Failed)
[EmailJS contact] échec 412 : Gmail_API: Request had insufficient authentication scopes.
```

## Ce que ça veut dire

Bonne nouvelle : le site, la clé publique, le modèle et le reCAPTCHA **fonctionnent**. EmailJS a
accepté le message.

Le blocage vient de la **connexion entre EmailJS et le compte Gmail** (gieebi.contact@gmail.com).
Quand ce compte a été connecté à EmailJS, la permission **« Envoyer des e-mails en votre nom »** n'a
pas été cochée sur l'écran de Google. EmailJS a donc le droit de se connecter au compte, mais **pas
d'envoyer** de mails avec.

Le code du site n'y est pour rien : la correction se fait uniquement sur EmailJS et Google.

---

## Étapes pour corriger

### Étape 1 — Retirer l'ancien accès chez Google

1. Connecte-toi à **gieebi.contact@gmail.com**.
2. Va sur <https://myaccount.google.com/connections>
   (ou : Compte Google → **Sécurité** → **Vos connexions à des applications et services tiers**).
3. Clique sur **EmailJS** → **Supprimer toutes les connexions** (ou « Supprimer l'accès »).

Cette étape oblige Google à redemander **toutes** les permissions à l'étape 3.

### Étape 2 — Déconnecter le service Gmail dans EmailJS

1. Va sur <https://dashboard.emailjs.com/admin> → menu **Email Services**.
2. Clique sur le service Gmail du contact (son ID est celui de `VITE_EMAILJS_SERVICE_CONTACT`
   dans `.env`).
3. Clique sur **Disconnect**.

⚠️ Ne **supprime pas** le service : son Service ID changerait et il faudrait modifier `.env`.

### Étape 3 — Reconnecter en cochant TOUTES les permissions

> ⚠️ La case à cocher n'est **pas sur le site d'EmailJS**. Elle apparaît dans une **fenêtre de
> Google** (pop-up) qui s'ouvre quand on clique sur le bouton de connexion dans EmailJS.

1. Dans EmailJS, sur la page du service Gmail, clique sur le bouton de connexion. Selon la version, il
   s'appelle **Connect Account** ou **Connect** (il remplace « Disconnect » après l'étape 2).
2. Une **fenêtre Google** s'ouvre. Si rien ne s'ouvre, autorise les **pop-ups** pour
   `dashboard.emailjs.com` (icône à droite de la barre d'adresse du navigateur), puis reclique.
3. Dans cette fenêtre Google, choisis le compte **gieebi.contact@gmail.com**.
4. Google affiche ensuite un écran du type « EmailJS souhaite accéder à votre compte Google » ou
   « Sélectionnez les éléments auxquels EmailJS peut accéder ». Sur cet écran :
   **coche la case « Envoyer des e-mails en votre nom »** (*Send email on your behalf*).
   Si l'écran propose **« Tout sélectionner »**, coche-le.
5. Clique sur **Continuer**. La fenêtre Google se ferme.
6. De retour dans EmailJS, la page doit afficher **Connected as `gieebi.contact@gmail.com`**.
   Clique sur **Update Service** (ou **Save**).

**Google ne montre aucune case ?** L'ancien accès n'a pas été retiré : Google réutilise les anciennes
permissions sans rien demander. Refais l'étape 1, puis recommence l'étape 3.

**Toujours rien ?** Crée un nouveau service à la place :

1. EmailJS → **Email Services** → **Add New Service** → **Gmail**.
2. Clique sur **Connect Account** et coche la case dans la fenêtre Google (voir ci-dessus).
3. Clique sur **Create Service** et copie le nouveau **Service ID** (`service_…`).
4. Dans `.env`, remplace la valeur de `VITE_EMAILJS_SERVICE_CONTACT` par ce nouvel ID.
5. Relance `npm run dev`. Pour le site en ligne, refais `npm run build` et remets `build/client`
   sur le serveur.

### Étape 4 — Tester depuis EmailJS

1. Dans **Email Services**, sur le service Gmail, clique sur **Send test email**.
2. Vérifie que le mail arrive.

Si le test échoue encore avec le même message, recommence les étapes 1 à 3 : la case n'a pas été
cochée.

### Étape 5 — Tester sur le site

Aucun changement de code et aucun nouveau build ne sont nécessaires : le Service ID ne change pas.

1. Ouvre la page **Contact** du site.
2. Envoie un message avec le formulaire **Nous écrire**.
3. Vérifie la réception dans **gieebi.contact@gmail.com** (pense aussi à regarder les **spams**).

### Étape 6 — Vérifier le formulaire « Rejoignez-nous »

Le formulaire **Rejoignez nos équipes** utilise le même service et le même modèle que **Nous écrire** :
il arrive lui aussi dans **gieebi.contact@gmail.com**. Envoie une candidature de test avec un CV et
vérifie que la pièce jointe arrive bien (modèle EmailJS → **Attachments** → champ `cv`).

---

## Si ça bloque encore

| Message dans la console (F12) | Cause et solution |
|---|---|
| `insufficient authentication scopes` (encore) | La case « Envoyer des e-mails en votre nom » n'a pas été cochée. Refaire les étapes 1 à 3. |
| `Gmail_API: Invalid grant` / `invalid_grant` | La connexion Gmail a expiré ou le mot de passe du compte a changé. Refaire l'étape 3 (**Connect Account**). |
| `Gmail_API: ... daily limit` / `quota` | Gmail limite le nombre d'envois par jour. Attendre 24 h ou utiliser un autre service. |
| `The service ID not found` | Le Service ID dans `.env` n'existe pas sur ce compte EmailJS. Copier le bon dans `.env`, puis refaire le build. |
| `reCAPTCHA: invalid-keys` | La clé secrète dans EmailJS (modèle → Settings) ne va pas avec la clé de site du `.env`. |

## Alternative si Gmail continue de poser problème

Dans **Email Services** → **Add New Service** → **Personal SMTP**, avec l'adresse de ton domaine
(par exemple `contact@gieebi.com` chez ton hébergeur) :

- **Host / Port** : ceux donnés par l'hébergeur (souvent `smtp.hostinger.com`, port `465`, SSL) ;
- **Utilisateur / mot de passe** : ceux de la boîte mail.

Copie ensuite le nouveau **Service ID** dans `.env`, puis refais `npm run build` et la mise en ligne.
