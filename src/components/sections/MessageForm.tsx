import { useId, useRef, useState, type BaseSyntheticEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CONTACT } from "../../data/site";
import { gsap, MQ, prefersReducedMotion, useGSAP } from "../../lib/gsap";
import { track } from "../../lib/analytics";
import { MAIL, sendMailForm, sendTime } from "../../lib/emailjs";
import { cooldownLeft, LIMITS, startCooldown, tooLong } from "../../lib/formGuard";
import { useHydrated } from "../../lib/useHydrated";
import { useStorm } from "../../lib/storm";
import { Button } from "../ui/Button";
import { Check } from "../ui/Icons";
import { Recaptcha, type RecaptchaHandle } from "../ui/Recaptcha";

const M = CONTACT.message;
/**
 * Taille maximale du CV, en Ko. Elle doit correspondre au plan EmailJS
 * (Personal : 500 Ko, Professional : 2 048 Ko) — sinon EmailJS refuse l'envoi.
 */
const MAX_KB = Number(import.meta.env.VITE_CV_MAX_KB) || 500;
const MAX_SIZE = MAX_KB * 1024;
const MAX_LABEL = MAX_KB >= 1024 ? `${+(MAX_KB / 1024).toFixed(1)} Mo` : `${MAX_KB} Ko`;
const withMax = (s: string) => s.replace("{max}", MAX_LABEL);

const schema = z
  .object({
    name: z.string().trim().min(2, M.errors.name).max(LIMITS.name, tooLong(LIMITS.name)),
    email: z
      .string()
      .trim()
      .max(LIMITS.email, M.errors.email)
      .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, M.errors.email),
    phone: z
      .string()
      .trim()
      .refine((v) => v === "" || /^[+()\d\s.-]{8,20}$/.test(v), M.errors.phone),
    subject: z.string().refine((v) => M.subjects.includes(v), M.errors.subject),
    message: z.string().trim().min(10, M.errors.message).max(LIMITS.message, tooLong(LIMITS.message)),
    cv: z.custom<FileList | undefined>().optional(),
    "bot-field": z.string().optional(),
  })
  .superRefine((d, ctx) => {
    // Le document n'est demandé (et vérifié) que pour une demande d'emploi ou de stage.
    if (!M.withFile.includes(d.subject)) return;
    const file = d.cv?.[0];
    if (!file) {
      ctx.addIssue({ code: "custom", path: ["cv"], message: M.errors.fileRequired });
      return;
    }
    if (!/\.(pdf|docx?)$/i.test(file.name))
      ctx.addIssue({ code: "custom", path: ["cv"], message: M.errors.fileType });
    else if (file.size > MAX_SIZE)
      ctx.addIssue({ code: "custom", path: ["cv"], message: withMax(M.errors.fileSize) });
  });
type MessageData = z.infer<typeof schema>;

async function sendMessage(data: MessageData, form: HTMLFormElement): Promise<void> {
  if (data["bot-field"]) return; // pot de miel anti-robots
  // Champs cachés lus par le modèle EmailJS : date, numéro (même vide) et adresse de réponse.
  const set = (name: string, value: string) => {
    const input = form.elements.namedItem(name);
    if (input instanceof HTMLInputElement) input.value = value;
  };
  set("time", sendTime());
  set("telephone", data.phone || "Non renseigné");
  set("reply_to", data.email);
  // sendForm envoie tous les champs nommés du formulaire, y compris le fichier « cv » (pièce jointe EmailJS).
  await sendMailForm("candidature", form);
}

/** Formulaire emploi / stage (envoi EmailJS vers gieebi.contact@gmail.com, avec le CV joint). */
export function MessageForm() {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [tooBig, setTooBig] = useState(false);
  const successRef = useRef<HTMLDivElement>(null);
  const storm = useStorm();
  const captchaRef = useRef<RecaptchaHandle>(null);
  const [captcha, setCaptcha] = useState<string | null>(null);
  const [captchaError, setCaptchaError] = useState(false);
  const hydrated = useHydrated();
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<MessageData>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", phone: "", subject: "", message: "", "bot-field": "" },
  });

  const subject = watch("subject");
  const files = watch("cv");
  const needsFile = M.withFile.includes(subject);
  const fileName = files && files.length ? files[0].name : M.fileNone;

  // Le champ document se déplie quand il apparaît.
  useGSAP(
    () => {
      if (!needsFile) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".file-field", {
          height: 0,
          autoAlpha: 0,
          y: -10,
          duration: 0.6,
          ease: "expo.out",
          clearProps: "height",
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [needsFile] },
  );

  const onSubmit = async (data: MessageData, event?: BaseSyntheticEvent) => {
    // Le widget ajoute au formulaire un champ « g-recaptcha-response », envoyé tel quel par sendForm.
    if (!captcha) {
      setCaptchaError(true);
      return;
    }
    try {
      const form = event?.target as HTMLFormElement | undefined;
      if (!form) throw new Error("Formulaire introuvable");
      if (cooldownLeft("candidature") > 0) throw new Error("Envoi trop rapproché");
      await sendMessage(data, form);
      startCooldown("candidature");
      track("form_submit", { form: "candidature", subject: data.subject });
      setStatus("success");
      reset();
      requestAnimationFrame(() => {
        const el = successRef.current;
        if (!el) return;
        el.focus();
        if (!prefersReducedMotion()) {
          gsap.from(el, { y: 20, autoAlpha: 0, duration: 0.8, ease: "expo.out" });
          storm.strikeElement(el.querySelector(".devis__check"), { intensity: 1.2, mode: "gc" });
        }
      });
    } catch (err) {
      // 413 : EmailJS refuse la taille de l'envoi (pièce jointe non déclarée dans le modèle ou plan insuffisant).
      setTooBig((err as { status?: number })?.status === 413);
      setStatus("error");
      captchaRef.current?.reset(); // un jeton reCAPTCHA ne sert qu'une fois
    }
  };

  const field = (name: keyof MessageData) => ({
    id: `${id}-${name}`,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${id}-${name}-err` : undefined,
  });
  const error = (name: keyof MessageData) =>
    errors[name] ? (
      <p className="field__error" id={`${id}-${name}-err`}>
        {errors[name]?.message}
      </p>
    ) : null;

  if (status === "success") {
    return (
      <div ref={successRef} className="devis__success" role="status" tabIndex={-1}>
        <span className="devis__check devis__check--gold" aria-hidden="true">
          <Check width={32} height={32} />
        </span>
        <h3>{M.successTitle}</h3>
        <p>{M.success}</p>
      </div>
    );
  }

  return (
    <div ref={root}>
      <form
        name="contact"
        encType="multipart/form-data"
        className="devis__form"
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        aria-label={M.title}
      >
        <p className="sr-only" aria-hidden="true">
          <label>
            Ne pas remplir <input tabIndex={-1} autoComplete="off" {...register("bot-field")} />
          </label>
        </p>
        <input type="hidden" name="to_email" value={MAIL.to} />
        <input type="hidden" name="form_type" value="Candidature (emploi / stage)" />
        <input type="hidden" name="time" defaultValue="" />
        <input type="hidden" name="telephone" defaultValue="" />
        <input type="hidden" name="reply_to" defaultValue="" />

        <div className="field" data-field>
          <label htmlFor={`${id}-name`}>{M.fields.name}</label>
          <input type="text" autoComplete="name" {...field("name")} {...register("name")} />
          {error("name")}
        </div>

        <div className="field" data-field>
          <label htmlFor={`${id}-email`}>{M.fields.email}</label>
          <input
            type="email"
            autoComplete="email"
            inputMode="email"
            {...field("email")}
            {...register("email")}
          />
          {error("email")}
        </div>

        <div className="field" data-field>
          <label htmlFor={`${id}-phone`}>{M.fields.phone}</label>
          <input type="tel" autoComplete="tel" inputMode="tel" {...field("phone")} {...register("phone")} />
          {error("phone")}
        </div>

        <div className="field" data-field>
          <label htmlFor={`${id}-subject`}>{M.fields.subject}</label>
          <span className="select">
            <select {...field("subject")} {...register("subject")}>
              <option value="" disabled>
                {M.subjectPlaceholder}
              </option>
              {M.subjects.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </span>
          {error("subject")}
        </div>

        {needsFile && (
          <div className="field field--full file-field">
            <span className="file-field__label" id={`${id}-cv-label`}>
              {withMax(M.fields.file)}
            </span>
            <label className="file-drop" htmlFor={`${id}-cv`}>
              <input
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="file-drop__input"
                aria-labelledby={`${id}-cv-label`}
                {...field("cv")}
                {...register("cv")}
              />
              <span className="file-drop__btn">{M.filePick}</span>
              <span className="file-drop__name">{fileName}</span>
            </label>
            {error("cv")}
          </div>
        )}

        <div className="field field--full" data-field>
          <label htmlFor={`${id}-message`}>{M.fields.message}</label>
          <textarea rows={5} {...field("message")} {...register("message")} />
          {error("message")}
        </div>

        <div className="field field--full" data-field>
          <Recaptcha
            ref={captchaRef}
            className="recaptcha"
            onToken={(t) => {
              setCaptcha(t);
              if (t) setCaptchaError(false);
            }}
          />
          {captchaError && (
            <p className="field__error" role="alert">
              {M.errors.captcha}
            </p>
          )}
        </div>

        {status === "error" && (
          <p className="devis__error field--full" role="alert">
            {tooBig ? M.errorTooBig : M.error}
          </p>
        )}

        <div className="field--full" data-field>
          <Button type="submit" variant="red" icon="right" disabled={isSubmitting || !hydrated}>
            {isSubmitting ? M.sending : M.submit}
          </Button>
        </div>
      </form>
    </div>
  );
}
