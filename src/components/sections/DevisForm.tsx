import { useId, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CONTACT } from "../../data/site";
import { gsap, prefersReducedMotion } from "../../lib/gsap";
import { track } from "../../lib/analytics";
import { sendMail, sendTime } from "../../lib/emailjs";
import { cooldownLeft, LIMITS, startCooldown, tooLong } from "../../lib/formGuard";
import { useHydrated } from "../../lib/useHydrated";
import { useStorm } from "../../lib/storm";
import { Button } from "../ui/Button";
import { Check } from "../ui/Icons";
import { Recaptcha, type RecaptchaHandle } from "../ui/Recaptcha";

const F = CONTACT.form;

const schema = z.object({
  name: z.string().trim().min(2, F.errors.name).max(LIMITS.name, tooLong(LIMITS.name)),
  phone: z
    .string()
    .trim()
    .regex(/^[+()\d\s.-]{8,20}$/, F.errors.phone),
  email: z
    .string()
    .trim()
    .max(LIMITS.email, F.errors.email)
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, F.errors.email),
  subject: z.string().trim().min(3, F.errors.subject).max(LIMITS.subject, tooLong(LIMITS.subject)),
  message: z.string().trim().min(10, F.errors.message).max(LIMITS.message, tooLong(LIMITS.message)),
  "bot-field": z.string().optional(),
});
type DevisData = z.infer<typeof schema>;

async function sendDevis(data: DevisData, captcha: string): Promise<void> {
  if (data["bot-field"]) return; // pot de miel anti-robots
  await sendMail("contact", {
    form_type: "Demande de contact / devis",
    time: sendTime(),
    name: data.name,
    phone: data.phone,
    telephone: data.phone,
    email: data.email,
    // « Répondre » dans la boîte mail écrit au visiteur (modèle EmailJS → Reply To = {{reply_to}}).
    reply_to: data.email,
    subject: data.subject,
    message: data.message,
    // Jeton vérifié côté EmailJS (modèle → Settings → reCAPTCHA V2).
    "g-recaptcha-response": captcha,
  });
}

/** Formulaire de contact (validation Zod, envoi EmailJS vers gieebi.contact@gmail.com). */
export function DevisForm() {
  const id = useId();
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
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
    formState: { errors, isSubmitting },
  } = useForm<DevisData>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", phone: "", email: "", subject: "", message: "", "bot-field": "" },
  });

  const onSubmit = async (data: DevisData) => {
    if (!captcha) {
      setCaptchaError(true);
      return;
    }
    if (cooldownLeft("contact") > 0) {
      setStatus("error");
      return;
    }
    try {
      await sendDevis(data, captcha);
      startCooldown("contact");
      track("form_submit", { form: "contact" });
      track("quote_request");
      setStatus("success");
      reset();
      requestAnimationFrame(() => {
        const el = successRef.current;
        if (!el) return;
        el.focus();
        if (!prefersReducedMotion()) {
          gsap.from(el, { y: 20, autoAlpha: 0, duration: 0.8, ease: "expo.out" });
          storm.strikeElement(el.querySelector(".devis__check"), { intensity: 1.2, mode: "eau" });
        }
      });
    } catch {
      setStatus("error");
      captchaRef.current?.reset(); // un jeton reCAPTCHA ne sert qu'une fois
    }
  };

  const field = (name: keyof DevisData) => ({
    id: `${id}-${name}`,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${id}-${name}-err` : undefined,
  });

  if (status === "success") {
    return (
      <div ref={successRef} className="devis__success" role="status" tabIndex={-1}>
        <span className="devis__check" aria-hidden="true">
          <Check width={32} height={32} />
        </span>
        <h3>{F.successTitle}</h3>
        <p>{F.success}</p>
      </div>
    );
  }

  return (
    <form
      name="devis"
      className="devis__form"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      aria-label={F.title}
    >
      <p className="sr-only" aria-hidden="true">
        <label>
          Ne pas remplir <input tabIndex={-1} autoComplete="off" {...register("bot-field")} />
        </label>
      </p>

      <div className="field" data-field>
        <label htmlFor={`${id}-name`}>{F.fields.name}</label>
        <input type="text" autoComplete="name" {...field("name")} {...register("name")} />
        {errors.name && (
          <p className="field__error" id={`${id}-name-err`}>
            {errors.name.message}
          </p>
        )}
      </div>

      <div className="field" data-field>
        <label htmlFor={`${id}-phone`}>{F.fields.phone}</label>
        <input type="tel" autoComplete="tel" inputMode="tel" {...field("phone")} {...register("phone")} />
        {errors.phone && (
          <p className="field__error" id={`${id}-phone-err`}>
            {errors.phone.message}
          </p>
        )}
      </div>

      <div className="field field--full" data-field>
        <label htmlFor={`${id}-email`}>{F.fields.email}</label>
        <input
          type="email"
          autoComplete="email"
          inputMode="email"
          {...field("email")}
          {...register("email")}
        />
        {errors.email && (
          <p className="field__error" id={`${id}-email-err`}>
            {errors.email.message}
          </p>
        )}
      </div>

      <div className="field field--full" data-field>
        <label htmlFor={`${id}-subject`}>{F.fields.subject}</label>
        <input type="text" {...field("subject")} {...register("subject")} />
        {errors.subject && (
          <p className="field__error" id={`${id}-subject-err`}>
            {errors.subject.message}
          </p>
        )}
      </div>

      <div className="field field--full" data-field>
        <label htmlFor={`${id}-message`}>{F.fields.message}</label>
        <textarea rows={5} {...field("message")} {...register("message")} />
        {errors.message && (
          <p className="field__error" id={`${id}-message-err`}>
            {errors.message.message}
          </p>
        )}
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
            {F.errors.captcha}
          </p>
        )}
      </div>

      {status === "error" && (
        <p className="devis__error field--full" role="alert">
          {F.error}
        </p>
      )}

      <div className="field--full" data-field>
        <Button type="submit" variant="red" icon="right" disabled={isSubmitting || !hydrated}>
          {isSubmitting ? F.sending : F.submit}
        </Button>
      </div>
    </form>
  );
}
