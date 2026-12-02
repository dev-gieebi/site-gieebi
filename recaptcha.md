# reCAPTCHA + EmailJS — procédure complète

Les deux formulaires de la page **Contact** sont protégés par la case Google
« Je ne suis pas un robot » (reCAPTCHA **v2**) et envoyés par **EmailJS** :

| Formulaire | Fichier | Destinataire |
|---|---|---|
| Contact | `src/components/sections/DevisForm.tsx` | gieebi.contact@gmail.com |
| Emploi / stage (avec CV) | `src/components/sections/MessageForm.tsx` | gieebigab.recrutement@gmail.com |

Le principe :

1. le visiteur coche la case → Google donne un **jeton** au navigateur ;
2. le formulaire envoie ce jeton à EmailJS avec le message (champ `g-recaptcha-response`) ;
3. EmailJS vérifie le jeton auprès de Google avec la **clé secrète** ; si le jeton est faux, le mail n'est pas envoyé.

> Il y a **deux clés** :
> - **clé de site** (publique) → dans le site (`.env`) ;
> - **clé secrète** → **uniquement** dans EmailJS. Jamais dans le code, jamais dans `.env`, jamais sur GitHub.

---

## Étape 1 — Créer les clés Google

1. Aller sur <https://www.google.com/recaptcha/admin/create> (compte Google de l'entreprise).
2. **Libellé** : `GIEEBI GABON`.
3. **Type** : *reCAPTCHA v2* → *Case à cocher « Je ne suis pas un robot »*.
   ⚠️ Pas la v3, pas « invisible » : le code est prévu pour la case à cocher.
4. **Domaines** (un par ligne) :
   - `localhost` (pour tester en local)
   - le domaine du site, ex. `gieebi-gabon.com` (sans `https://`, sans `/`)
   - le domaine de l'hébergeur si vous testez dessus (ex. `xxx.netlify.app`)
5. Valider → noter la **clé de site** et la **clé secrète**.

- [ ] Clés créées

## Étape 2 — Clé de site dans le projet

Dans le fichier **`.env`** à la racine (et **pas** `.env.example`, que Vite ne lit pas) :

```env
VITE_RECAPTCHA_SITE_KEY=6Ld5PjouAAAAAJJ-aFKFp2u9F8LQQEgRQJbu8g65
```

Puis **arrêter et relancer** le serveur : `Ctrl + C`, puis `npm run dev`.
Vite ne relit le `.env` qu'au démarrage.

- [x] Clé de site dans `.env`
- [ ] Serveur relancé

## Étape 3 — Configurer EmailJS

Sur <https://dashboard.emailjs.com> :

### 3.1 Clé publique EmailJS
*Account → General → Public Key* → la copier dans `.env` :

```env
VITE_EMAILJS_PUBLIC_KEY=xxxxxxxxxxxxxxx
```

### 3.2 Deux services (un par boîte Gmail)
*Email Services → Add New Service → Gmail* :

| Service | Compte Gmail à connecter | Variable `.env` |
|---|---|---|
| Contact | gieebi.contact@gmail.com | `VITE_EMAILJS_SERVICE_CONTACT` |
| Recrutement | gieebigab.recrutement@gmail.com | `VITE_EMAILJS_SERVICE_RECRUTEMENT` (= `service_eaje8rd`) |

### 3.3 Deux modèles (templates)
*Email Templates → Create New Template* :

**Modèle Contact** → `VITE_EMAILJS_TEMPLATE_CONTACT`
- *To Email* : `{{to_email}}`
- Sujet : `Nouveau message — {{subject}}`
- Corps : `{{name}}` · `{{phone}}` · `{{subject}}` · `{{message}}`

**Modèle Recrutement** → `VITE_EMAILJS_TEMPLATE_RECRUTEMENT` (= `template_nlmu00h`)
- *To Email* : `{{to_email}}`
- *Reply To* : `{{email}}`
- Sujet : `{{subject}} — {{name}}`
- Corps : `{{name}}` · `{{email}}` · `{{phone}}` · `{{subject}}` · `{{message}}`
- Onglet **Attachments** → *Add Attachment* → **Variable Attachment**, nom du paramètre : **`cv`**

### 3.4 Activer la vérification reCAPTCHA (dans **chacun** des deux modèles)
*Modèle → Settings* → cocher **« Use reCAPTCHA V2 verification »** → coller la **clé secrète** Google → *Save*.

⚠️ Sans cette étape, la case s'affiche mais ne protège rien : un robot peut appeler EmailJS directement.

- [ ] Public Key dans `.env`
- [ ] Service Contact créé + ID dans `.env`
- [ ] Service Recrutement créé
- [ ] Modèle Contact créé + ID dans `.env`
- [ ] Modèle Recrutement créé (avec pièce jointe `cv`)
- [ ] reCAPTCHA activé dans les **deux** modèles

> 📎 **Taille des pièces jointes** : l'offre gratuite EmailJS limite fortement la taille des
> fichiers. Vérifiez la limite de votre offre ; le formulaire accepte jusqu'à 5 Mo
> (`MAX_SIZE` dans `MessageForm.tsx`) — à réduire si besoin.

## Étape 4 — Tester en local

1. `npm run dev` → ouvrir <http://localhost:5173/contact>.
2. La case « Je ne suis pas un robot » apparaît au-dessus du bouton d'envoi.
3. Envoyer **sans** cocher → message « Cochez la case… ».
4. Cocher → envoyer → écran « Demande envoyée » / « Candidature envoyée ».
5. Vérifier la réception dans **chaque** boîte Gmail (et les spams).
6. Formulaire emploi : vérifier que le CV est bien joint.

- [ ] Formulaire contact reçu sur gieebi.contact@gmail.com
- [ ] Formulaire emploi reçu sur gieebigab.recrutement@gmail.com, avec CV

## Étape 5 — Mise en ligne

Chez l'hébergeur (Netlify : *Site configuration → Environment variables*), ajouter **les mêmes
variables** que dans `.env` :

```
VITE_RECAPTCHA_SITE_KEY
VITE_EMAILJS_PUBLIC_KEY
VITE_EMAILJS_SERVICE_CONTACT
VITE_EMAILJS_TEMPLATE_CONTACT
VITE_EMAILJS_SERVICE_RECRUTEMENT
VITE_EMAILJS_TEMPLATE_RECRUTEMENT
```

Puis **relancer un déploiement** (les variables `VITE_` sont intégrées au moment de la compilation).
Vérifier que le domaine final figure bien dans la liste des domaines reCAPTCHA (étape 1).

- [ ] Variables ajoutées chez l'hébergeur
- [ ] Redéployé et testé en ligne

---

## Dépannage

| Symptôme | Cause / solution |
|---|---|
| Console : `VITE_RECAPTCHA_SITE_KEY manquante` | Clé absente de **`.env`** (pas `.env.example`) ou serveur pas relancé. |
| Case affichée avec « Erreur : domaine non valide » | Ajouter le domaine (ou `localhost`) dans la console reCAPTCHA. |
| Envoi impossible, message d'erreur rouge | Ouvrir la console (F12) : identifiant EmailJS manquant/erroné, ou reCAPTCHA non validé côté EmailJS (clé secrète incorrecte). |
| Les champs apparaissent dans l'URL (`/contact?name=…`) | Le formulaire a été envoyé avant le chargement de JavaScript. Le bouton est désormais désactivé tant que la page n'est pas prête ; recharger la page. |
| Mail reçu sans CV | Pièce jointe `cv` non déclarée dans le modèle Recrutement, ou fichier trop lourd pour l'offre EmailJS. |
| Case « expirée » | Le jeton dure ~2 minutes : recocher la case. |

## Où est le code ?

- `src/components/ui/Recaptcha.tsx` — chargement du script Google (rendu explicite) et affichage de la case.
- `src/lib/emailjs.ts` — envoi EmailJS et adresses de destination.
- `src/components/sections/DevisForm.tsx` / `MessageForm.tsx` — les deux formulaires.
- `.env` (privé, ignoré par git) / `.env.example` (modèle).
