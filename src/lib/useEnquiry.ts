import { useRef, useState, type FocusEvent, type FormEvent } from "react";
import { track } from "./analytics";
import { CONTACT } from "../data/contact";

const METHODS = {
  audit: "form_capture",
  case_study: "form_capture",
  starter: "starter_capture",
} as const;

/** Form telemetry uses only the form type, page, and validation category. */
export function useEnquiry(type: keyof typeof METHODS, demo?: string) {
  const [submitting, setSubmitting] = useState(false);
  const [succeeded, setSucceeded] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);
  const started = useRef(false);
  const details = () => ({
    enquiry_type: type,
    page: window.location.pathname,
    ...(demo ? { demo } : {}),
  });
  function start(event?: FocusEvent<HTMLFormElement>) {
    if (event && !(event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement)) return;
    if (started.current) return;
    started.current = true;
    track("enquiry_form_start", details());
  }
  function invalid(event: FormEvent<HTMLFormElement>) {
    const field = event.target;
    if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) return;
    start();
    track("enquiry_form_error", {
      ...details(),
      reason: field.validity.valueMissing ? "missing" : field.validity.typeMismatch ? "format" : "invalid",
    });
  }
  async function submit(event: FormEvent<HTMLFormElement>): Promise<boolean> {
    event.preventDefault();
    if (pending.current) return false;
    const form = event.currentTarget;
    if (!form.reportValidity()) return false;
    start();
    track("enquiry_form_submit", details());
    const values = new FormData(form);
    pending.current = true;
    setSubmitting(true);
    setError("");
    try {
      // Formspree (formspree.io): set formspreeId in src/site.config.ts.
      const response = await fetch(`https://formspree.io/f/${CONTACT.formspreeId}`, {
        method: "POST",
        headers: { accept: "application/json" },
        body: values,
      });
      const result = (await response.json().catch(() => ({}))) as { errors?: { message: string }[] };
      if (!response.ok)
        throw new Error(
          result.errors?.map((e) => e.message).join(" ") || "Your enquiry could not be sent. Please try again.",
        );
      setSucceeded(true);
      track("generate_lead", { ...details(), method: METHODS[type] });
      return true;
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Please try again or use WhatsApp or email.",
      );
      track("enquiry_form_error", { ...details(), reason: "capture" });
      return false;
    } finally {
      pending.current = false;
      setSubmitting(false);
    }
  }
  return { submitting, succeeded, error, submit, start, invalid };
}
