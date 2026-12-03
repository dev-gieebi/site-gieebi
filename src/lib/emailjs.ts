import emailjs from "@emailjs/browser";

/**
 * Envoi des formulaires via EmailJS.
 * Les deux formulaires (« Nous contacter » et « Rejoignez-nous ») partent vers gieebi.contact@gmail.com,
 * avec le même service et le même modèle EmailJS.
 * Les identifiants sont lus dans les variables d'environnement (.env).
 * Dans le modèle EmailJS, mettre « To Email » = {{to_email}} (ou l'adresse en dur).
 */
const env = import.meta.env;

export const MAIL = {
  to: "gieebi.contact@gmail.com",
  serviceId: env.VITE_EMAILJS_SERVICE_CONTACT,
  templateId: env.VITE_EMAILJS_TEMPLATE_CONTACT,
} as const;

/** Date et heure d'envoi, lisibles dans le mail ({{time}}). */
export function sendTime(): string {
  return new Date().toLocaleString("fr-FR", { dateStyle: "full", timeStyle: "short" });
}

/** Nom du formulaire, utilisé uniquement pour les messages d'erreur dans la console. */
type Channel = "contact" | "candidature";

function config(channel: Channel) {
  const { serviceId, templateId } = MAIL;
  const publicKey = env.VITE_EMAILJS_PUBLIC_KEY;
  if (!publicKey || !serviceId || !templateId) {
    throw new Error(`EmailJS non configuré pour « ${channel} » (voir .env).`);
  }
  return { serviceId, templateId, publicKey };
}

/** Affiche dans la console (F12) la raison exacte donnée par EmailJS, puis relance l'erreur. */
async function explain<T>(channel: Channel, p: Promise<T>): Promise<T> {
  try {
    return await p;
  } catch (err) {
    const e = err as { status?: number; text?: string };
    console.error(`[EmailJS ${channel}] échec ${e?.status ?? ""} : ${e?.text ?? String(err)}`);
    throw err;
  }
}

/** Envoi de simples champs texte. */
export async function sendMail(channel: Channel, params: Record<string, string>): Promise<void> {
  const { serviceId, templateId, publicKey } = config(channel);
  await explain(channel, emailjs.send(serviceId, templateId, { to_email: MAIL.to, ...params }, { publicKey }));
}

/** Envoi d'un formulaire complet (permet de joindre un fichier via un champ <input type="file">). */
export async function sendMailForm(channel: Channel, form: HTMLFormElement): Promise<void> {
  const { serviceId, templateId, publicKey } = config(channel);
  await explain(channel, emailjs.sendForm(serviceId, templateId, form, { publicKey }));
}
