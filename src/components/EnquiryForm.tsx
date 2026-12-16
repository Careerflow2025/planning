"use client";

import { useState, type FormEvent } from "react";

// Enquiry form shown on every area page. It posts to Netlify Forms (the form
// is declared statically in public/__forms.html so Netlify can detect it);
// Netlify emails each submission to the address set on the form notification.
export const ENQUIRY_FORM_NAME = "assessment-enquiry";
export const ENQUIRY_EMAIL = "plan@planninglabs.co.uk";

interface EnquiryFormProps {
  assessment: string;
  area: string;
}

type Status = "idle" | "sending" | "sent" | "error";

const inputClass =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";

export default function EnquiryForm({ assessment, area }: EnquiryFormProps) {
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const body = new URLSearchParams();
    data.forEach((value, key) => body.append(key, String(value)));

    setStatus("sending");
    try {
      const response = await fetch("/__forms.html", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setStatus("sent");
      form.reset();
      const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
      gtag?.("event", "generate_lead", { assessment, area });
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="rounded-2xl border border-green-200 bg-green-50 p-6" role="status">
        <h3 className="text-lg font-bold text-green-900">Thank you, we have your request</h3>
        <p className="mt-1 text-sm text-green-900">
          We will reply by email about your {assessment} in {area}.
        </p>
      </div>
    );
  }

  return (
    <form
      name={ENQUIRY_FORM_NAME}
      onSubmit={handleSubmit}
      className="rounded-2xl border border-primary/15 bg-primary/5 p-6"
    >
      <input type="hidden" name="form-name" value={ENQUIRY_FORM_NAME} />
      <input type="hidden" name="assessment" value={assessment} />
      <input type="hidden" name="area" value={area} />
      <input type="hidden" name="subject" value={`${assessment} enquiry: ${area}`} />
      {/* Honeypot: hidden from people, filled in by bots. */}
      <p className="hidden" aria-hidden="true">
        <label>
          Leave this empty <input name="bot-field" tabIndex={-1} autoComplete="off" />
        </label>
      </p>

      <h3 className="text-lg font-bold text-gray-900">
        Request a {assessment} in {area}
      </h3>
      <p className="mt-1 text-sm text-gray-600">
        Tell us about the site and we will reply by email.
      </p>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-gray-800">
          Name
          <input className={`${inputClass} mt-1`} name="name" type="text" autoComplete="name" required />
        </label>
        <label className="block text-sm font-medium text-gray-800">
          Email
          <input className={`${inputClass} mt-1`} name="email" type="email" autoComplete="email" required />
        </label>
        <label className="block text-sm font-medium text-gray-800">
          Phone (optional)
          <input className={`${inputClass} mt-1`} name="phone" type="tel" autoComplete="tel" />
        </label>
        <label className="block text-sm font-medium text-gray-800">
          Site address or postcode
          <input className={`${inputClass} mt-1`} name="site" type="text" required />
        </label>
        <label className="block text-sm font-medium text-gray-800 sm:col-span-2">
          What are you planning to build or change?
          <textarea className={`${inputClass} mt-1`} name="details" rows={4} required />
        </label>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status === "sending"}
          className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-primary-hover disabled:opacity-60"
        >
          {status === "sending" ? "Sending…" : "Send request"}
        </button>
        <p className="text-xs text-gray-500">
          We use these details only to reply to your request.
        </p>
      </div>

      {status === "error" && (
        <p className="mt-4 text-sm text-red-700" role="alert">
          Your request was not sent. Try again, or email{" "}
          <a className="underline" href={`mailto:${ENQUIRY_EMAIL}`}>{ENQUIRY_EMAIL}</a>.
        </p>
      )}
    </form>
  );
}
