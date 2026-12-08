"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { FaCheckCircle, FaListUl, FaPaperPlane } from "react-icons/fa";
import { ContactQuickLinks } from "@/components/contact/ContactQuickLinks";
import { useToast } from "@/components/ui/ToastProvider";
import { trackEvent } from "@/lib/analytics";
import { getApiErrorMessage, sendContactMessage } from "@/lib/api/publicForms";
import { registerIubendaConsentForm, submitIubendaConsentForm } from "@/lib/iubendaConsent";

const FORM_ID = "real-estate-quick-enquiry";
const SUBMIT_ID = "real-estate-quick-enquiry-submit";
export const QUICK_ENQUIRY_SUBJECT = "Real Estate (quick enquiry)";
const MESSAGE_LIMIT = 1500;

const inputClass =
  "w-full rounded-xl border border-white/15 bg-gray-950 px-4 py-3 text-white placeholder-gray-600 outline-none transition focus:border-accent focus:ring-1 focus:ring-accent";
const labelClass = "mb-2 block text-xs font-bold uppercase tracking-[0.18em] text-gray-400";

type QuickData = { name: string; email: string; phone: string; location: string; message: string };
const initialData: QuickData = { name: "", email: "", phone: "", location: "", message: "" };

export function buildQuickEnquiryMessage(data: QuickData): string {
  return [
    `Phone: ${data.phone.trim() || "Not given"}`,
    `Property / area: ${data.location.trim() || "Not given"}`,
    "",
    data.message.trim(),
  ].join("\n");
}

type Props = {
  onShowFullForm: () => void;
};

export function RealEstateQuickEnquiry({ onShowFullForm }: Props) {
  const [data, setData] = useState<QuickData>(initialData);
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  useEffect(
    () =>
      registerIubendaConsentForm({
        formId: FORM_ID,
        submitButtonId: SUBMIT_ID,
        subject: { full_name: "name", email: "email" },
        preferences: { contact_request: "contact_request" },
      }),
    [],
  );

  const change = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setData((current) => ({ ...current, [name]: value }));
    setError(null);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!data.name.trim() || !data.email.trim() || !data.message.trim()) {
      setError("Please add your name, email and a short message.");
      return;
    }
    setStatus("submitting");
    setError(null);
    try {
      await sendContactMessage({
        name: data.name.trim(),
        email: data.email.trim(),
        subject: QUICK_ENQUIRY_SUBJECT,
        message: buildQuickEnquiryMessage(data),
      });
      submitIubendaConsentForm(FORM_ID);
      trackEvent("real_estate_quick_enquiry_submit", { has_phone: Boolean(data.phone.trim()) });
      setStatus("success");
      setData(initialData);
      showToast("Enquiry sent.", "success");
    } catch (submitError) {
      const message = getApiErrorMessage(
        submitError,
        "We could not send your enquiry. Please try again, call or WhatsApp us.",
      );
      setError(message);
      setStatus("idle");
      showToast(message, "error");
    }
  };

  const showFullForm = () => {
    trackEvent("real_estate_full_form_opened", { from: "quick_enquiry" });
    onShowFullForm();
  };

  return (
    <section
      id="enquire"
      className="scroll-mt-[calc(var(--site-header-height,96px)+var(--real-estate-section-nav-height,64px)+1rem)] bg-gray-950 py-20"
    >
      <div className="container mx-auto grid max-w-7xl gap-10 px-4 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-accent">Quick enquiry</p>
          <h2 className="font-serif text-3xl font-bold md:text-5xl">Tell us about the property.</h2>
          <p className="mt-5 text-gray-400">
            A few lines is enough. We&apos;ll come back with the right package, a quote and available dates.
          </p>
          <ContactQuickLinks location="real_estate_quick_enquiry" className="mt-8" />
        </div>

        {status === "success" ? (
          <div role="status" className="flex flex-col items-center justify-center rounded-[2rem] border border-white/10 bg-black p-8 text-center">
            <FaCheckCircle className="mb-5 text-5xl text-accent" aria-hidden="true" />
            <h3 className="font-serif text-3xl font-bold">Thanks, we&apos;ve got it.</h3>
            <p className="mt-4 max-w-md text-gray-400">We usually reply within a few hours.</p>
            <button type="button" onClick={() => setStatus("idle")} className="mt-8 rounded-full border border-white/20 px-6 py-3">
              Send another enquiry
            </button>
          </div>
        ) : (
          <form id={FORM_ID} onSubmit={submit} noValidate className="space-y-5 rounded-[2rem] border border-white/10 bg-black p-6 md:p-8">
            <input type="hidden" name="contact_request" value="true" readOnly />
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="quick-name" className={labelClass}>Name *</label>
                <input id="quick-name" name="name" required value={data.name} onChange={change} autoComplete="name" className={inputClass} />
              </div>
              <div>
                <label htmlFor="quick-email" className={labelClass}>Email *</label>
                <input id="quick-email" name="email" type="email" required value={data.email} onChange={change} autoComplete="email" className={inputClass} />
              </div>
              <div>
                <label htmlFor="quick-phone" className={labelClass}>Phone <span className="normal-case tracking-normal text-gray-500">(optional)</span></label>
                <input id="quick-phone" name="phone" type="tel" value={data.phone} onChange={change} autoComplete="tel" className={inputClass} />
              </div>
              <div>
                <label htmlFor="quick-location" className={labelClass}>Property or area <span className="normal-case tracking-normal text-gray-500">(optional)</span></label>
                <input id="quick-location" name="location" value={data.location} onChange={change} placeholder="e.g. Athenry, 4-bed detached" className={inputClass} />
              </div>
            </div>
            <div>
              <label htmlFor="quick-message" className={labelClass}>Message *</label>
              <textarea
                id="quick-message"
                name="message"
                required
                rows={4}
                maxLength={MESSAGE_LIMIT}
                value={data.message}
                onChange={change}
                placeholder="What do you need, and roughly when?"
                className={`${inputClass} resize-none`}
              />
            </div>
            {error ? <p role="alert" className="rounded-xl bg-red-500/10 p-4 text-sm text-red-100">{error}</p> : null}
            <button
              id={SUBMIT_ID}
              type="submit"
              disabled={status === "submitting"}
              className="flex w-full items-center justify-center gap-3 rounded-full bg-[#16a34a] px-6 py-4 font-bold text-white disabled:opacity-60"
            >
              <FaPaperPlane aria-hidden="true" />
              {status === "submitting" ? "Sending…" : "Send enquiry"}
            </button>
            <div className="border-t border-white/10 pt-5 text-center">
              <p className="text-sm text-gray-400">Know exactly what you need?</p>
              <button
                type="button"
                onClick={showFullForm}
                className="mt-2 inline-flex items-center gap-2 font-bold text-accent underline-offset-4 hover:underline"
              >
                <FaListUl aria-hidden="true" />
                Add all the property details
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
