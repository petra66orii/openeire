"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { FaCheckCircle, FaTimes } from "react-icons/fa";
import { trackEvent } from "@/lib/analytics";
import { getApiErrorMessage, newsletterSignup } from "@/lib/api/publicForms";
import { registerIubendaConsentForm, submitIubendaConsentForm } from "@/lib/iubendaConsent";

// Kept separate from the art-print modal's keys, so dismissing or joining one
// list never hides the other.
export const RE_DISMISSED_UNTIL_KEY = "openeire:re-newsletter-dismissed-until";
export const RE_SUBSCRIBED_KEY = "openeire:re-newsletter-subscribed";
export const RE_NEWSLETTER_SOURCE = "real_estate_tips";
const DISMISS_DURATION_MS = 30 * 24 * 60 * 60 * 1000;
const OPEN_AFTER_MS = 15_000;
const OPEN_AT_SCROLL_RATIO = 0.5;
const FORM_ID = "real-estate-newsletter-form";
const SUBMIT_ID = "real-estate-newsletter-submit";

export const isRealEstatePath = (pathname: string): boolean =>
  pathname === "/real-estate" || pathname.startsWith("/real-estate/");

const safeGet = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const safeSet = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage unavailable: the modal just shows again next visit */
  }
};

const isDismissed = () => {
  const until = Number(safeGet(RE_DISMISSED_UNTIL_KEY));
  return Number.isFinite(until) && until > Date.now();
};
const isSubscribed = () => safeGet(RE_SUBSCRIBED_KEY) === "1";

// Don't interrupt someone who is filling in an enquiry form.
const isTypingInForm = () => {
  const active = document.activeElement;
  return Boolean(active && active.closest("form") && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName));
};

export function RealEstateNewsletterModal() {
  const pathname = usePathname() ?? "/";
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const eligible = isRealEstatePath(pathname);

  const closeWithDismissal = () => {
    safeSet(RE_DISMISSED_UNTIL_KEY, String(Date.now() + DISMISS_DURATION_MS));
    setIsOpen(false);
  };

  useEffect(() => {
    if (!eligible) {
      setIsOpen(false);
      return;
    }
    if (isDismissed() || isSubscribed()) return;

    let triggered = false;
    const open = () => {
      if (triggered || isDismissed() || isSubscribed() || isTypingInForm()) return;
      triggered = true;
      setIsOpen(true);
      trackEvent("real_estate_newsletter_shown", { page_path: pathname });
    };

    const timeoutId = window.setTimeout(open, OPEN_AFTER_MS);
    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable > 0 && window.scrollY / scrollable >= OPEN_AT_SCROLL_RATIO) open();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener("scroll", onScroll);
    };
  }, [eligible, pathname]);

  useEffect(() => {
    if (!isOpen || isSuccess) return;
    return registerIubendaConsentForm({
      formId: FORM_ID,
      submitButtonId: SUBMIT_ID,
      subject: { email: "email" },
      preferences: { newsletter: "newsletter_consent" },
    });
  }, [isOpen, isSuccess]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeWithDismissal();
      }
    };
    const scrollY = window.scrollY;
    const original = {
      overflow: document.body.style.overflow,
      position: document.body.style.position,
      top: document.body.style.top,
      width: document.body.style.width,
    };
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = "100%";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      Object.assign(document.body.style, original);
      window.removeEventListener("keydown", onKeyDown);
      window.scrollTo({ top: scrollY, behavior: "auto" });
    };
  }, [isOpen]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      await newsletterSignup({ email, source: RE_NEWSLETTER_SOURCE });
      submitIubendaConsentForm(FORM_ID);
      safeSet(RE_SUBSCRIBED_KEY, "1");
      trackEvent("real_estate_newsletter_signup", { page_path: pathname });
      setIsSuccess(true);
      setEmail("");
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error, "We could not add that email. Please try again."));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-80 flex items-end justify-center overflow-y-auto overscroll-contain p-4 sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="real-estate-newsletter-title"
    >
      <button
        type="button"
        className="fixed inset-0 cursor-default bg-black/70 backdrop-blur-sm"
        onClick={closeWithDismissal}
        aria-label="Close property tips signup"
      />
      <div className="relative z-10 max-h-[calc(100dvh-2rem)] w-full max-w-xl overflow-y-auto overscroll-contain rounded-[28px] border border-white/10 bg-[radial-gradient(circle_at_top,_rgba(22,163,74,0.12),_transparent_40%),linear-gradient(180deg,_rgba(17,24,39,0.98),_rgba(5,8,14,0.98))] shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
        <button
          type="button"
          onClick={closeWithDismissal}
          aria-label="Close property tips signup"
          className="absolute right-4 top-4 rounded-full border border-white/10 bg-white/5 p-2 text-gray-300 transition-colors hover:border-white/20 hover:text-white"
        >
          <FaTimes aria-hidden="true" />
        </button>

        <div className="px-6 pb-6 pt-8 sm:px-10 sm:pb-10 sm:pt-10">
          {isSuccess ? (
            <div className="space-y-5" role="status">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#16a34a]/15 text-[#16a34a]">
                <FaCheckCircle className="text-xl" aria-hidden="true" />
              </div>
              <h2 id="real-estate-newsletter-title" className="font-serif text-3xl font-bold text-white">
                You&apos;re on the list
              </h2>
              <p className="text-base leading-relaxed text-gray-300">
                Thanks. Our next set of property marketing tips will land in your inbox.
              </p>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="inline-flex rounded-full bg-[#16a34a] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#15803d]"
              >
                Back to the page
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">
                  For agents, auctioneers &amp; sellers
                </p>
                <h2
                  id="real-estate-newsletter-title"
                  className="max-w-md font-serif text-3xl font-bold leading-tight text-white sm:text-4xl"
                >
                  Get property marketing tips that help listings sell
                </h2>
                <p className="max-w-lg text-sm leading-7 text-gray-300 sm:text-base">
                  Short, practical emails on listing photos, drone and video, when to shoot, and how to
                  present a property, from our work across Galway and Connacht. No spam, unsubscribe any time.
                </p>
              </div>

              <form id={FORM_ID} onSubmit={handleSubmit} className="space-y-4">
                <input type="hidden" name="newsletter_consent" value="true" readOnly />
                <label htmlFor="real-estate-newsletter-email" className="block">
                  <span className="mb-2 block text-xs font-bold uppercase tracking-[0.22em] text-gray-500">
                    Email address
                  </span>
                  <input
                    id="real-estate-newsletter-email"
                    name="email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@agency.ie"
                    required
                    autoComplete="email"
                    className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-white placeholder:text-gray-500 focus:border-[#16a34a] focus:outline-none focus:ring-1 focus:ring-[#16a34a]"
                  />
                </label>

                {errorMessage ? (
                  <div role="alert" className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                    {errorMessage}
                  </div>
                ) : null}

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    id={SUBMIT_ID}
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex w-full items-center justify-center rounded-full bg-[#16a34a] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#15803d] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    {isSubmitting ? "Joining..." : "Send me the tips"}
                  </button>
                  <button
                    type="button"
                    onClick={closeWithDismissal}
                    className="inline-flex w-full items-center justify-center rounded-full border border-white/10 px-5 py-3 text-sm font-medium text-gray-300 transition-colors hover:border-white/20 hover:text-white sm:w-auto"
                  >
                    Maybe later
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
