"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { PaperPlaneTilt } from "@phosphor-icons/react";
import { useLocale } from "@/components/LocaleProvider";

type Status = "idle" | "submitting" | "success" | "error";

const fieldClass =
  "w-full rounded-full border border-muted bg-surface px-5 py-3 font-sans text-sm text-foreground placeholder:text-muted outline-hidden transition-colors focus:border-accent focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

const textareaClass =
  "w-full rounded-2xl border border-muted bg-surface px-5 py-4 font-sans text-sm text-foreground placeholder:text-muted outline-hidden transition-colors focus:border-accent focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

const labelClass =
  "block font-sans text-xs uppercase tracking-[0.1em] text-muted";

export function ContactForm() {
  const { t } = useLocale();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState(""); // honeypot -- real visitors never see this
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message, company }),
      });
      const data: { ok?: boolean; error?: string } = await res.json();
      if (!res.ok) {
        throw new Error(data.error || t.contactForm.genericError);
      }
      setStatus("success");
      // the Helix avatars celebrate (components/world/HelixScene)
      window.dispatchEvent(new Event("helix:message-sent"));
      setName("");
      setEmail("");
      setMessage("");
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : t.contactForm.genericError);
    }
  }

  if (status === "success") {
    return (
      <div className="border border-border bg-surface p-8">
        <p className="font-serif text-xl text-foreground">{t.contactForm.successTitle}</p>
        <p className="mt-2 font-sans text-sm text-muted">{t.contactForm.successBody}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate={false}>
      <input
        type="text"
        name="company"
        value={company}
        onChange={(e) => setCompany(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute left-[-9999px] h-0 w-0 opacity-0"
      />

      <div>
        <label htmlFor="contact-name" className={labelClass}>
          {t.contactForm.fullName}
        </label>
        <input
          id="contact-name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t.contactForm.namePlaceholder}
          className={`${fieldClass} mt-2`}
        />
      </div>

      <div>
        <label htmlFor="contact-email" className={labelClass}>
          {t.contactForm.emailAddress}
        </label>
        <input
          id="contact-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t.contactForm.emailPlaceholder}
          className={`${fieldClass} mt-2`}
        />
      </div>

      <div>
        <label htmlFor="contact-message" className={labelClass}>
          {t.contactForm.message}
        </label>
        <textarea
          id="contact-message"
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={t.contactForm.messagePlaceholder}
          className={`${textareaClass} mt-2 resize-y`}
        />
      </div>

      {status === "error" && (
        <p className="font-sans text-sm text-danger">{errorMsg}</p>
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="send-btn px-6 py-3 font-sans text-sm uppercase tracking-[0.15em] outline-hidden disabled:opacity-50"
      >
        <span className="send-btn-icon-wrapper" aria-hidden="true">
          <PaperPlaneTilt size={18} className="send-btn-icon" />
        </span>
        <span className="send-btn-label">
          {status === "submitting" ? t.contactForm.sending : t.contactForm.send}
        </span>
      </button>

      <p className="font-sans text-xs italic text-muted">{t.contactForm.privacyNote}</p>
    </form>
  );
}
