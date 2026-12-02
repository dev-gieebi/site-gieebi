import emailjs from "@emailjs/browser";

/**
 * Envoi des formulaires via EmailJS.
 *  - contact     → gieebi.contact@gmail.com
 *  - recrutement → gieebigab.recrutement@gmail.com
 * Les identifiants sont lus dans les variables d'environnement (.env).
 * Dans chaque modèle EmailJS, mettre « To Email » = {{to_email}} (ou l'adresse en dur).
 */
const env = import.meta.env;

export const MAIL = {
  contact: {
    to: "gieebi.contact@gmail.com",
    serviceId: env.VITE_EMAILJS_SERVICE_CONTACT,
    templateId: env.VITE_EMAILJS_TEMPLATE_CONTACT,
  },
  recrutement: {
    to: "gieebigab.recrutement@gmail.com",
    serviceId: env.VITE_EMAILJS_SERVICE_RECRUTEMENT,
    templateId: env.VITE_EMAILJS_TEMPLATE_RECRUTEMENT,
  },
} as const;

type Channel = keyof typeof MAIL;

function config(channel: Channel) {
  const { serviceId, templateId } = MAIL[channel];
  const publicKey = env.VITE_EMAILJS_PUBLIC_KEY;
  if (!publicKey || !serviceId || !templateId) {
    throw new Error(`EmailJS non configuré pour « ${channel} » (voir .env).`);
  }
  return { serviceId, templateId, publicKey };
}

/** Envoi de simples champs texte. */
export async function sendMail(channel: Channel, params: Record<string, string>): Promise<void> {
  const { serviceId, templateId, publicKey } = config(channel);
  await emailjs.send(serviceId, templateId, { to_email: MAIL[channel].to, ...params }, { publicKey });
}

/** Envoi d'un formulaire complet (permet de joindre un fichier via un champ <input type="file">). */
export async function sendMailForm(channel: Channel, form: HTMLFormElement): Promise<void> {
  const { serviceId, templateId, publicKey } = config(channel);
  await emailjs.sendForm(serviceId, templateId, form, { publicKey });
}
