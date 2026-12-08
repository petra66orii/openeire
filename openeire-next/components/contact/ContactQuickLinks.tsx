"use client";

import { usePathname } from "next/navigation";
import { FaPhoneAlt, FaWhatsapp } from "react-icons/fa";
import { buildWhatsAppHref } from "@/components/WhatsAppButton";
import { trackEvent } from "@/lib/analytics";
import { SITE_PHONE_DISPLAY, SITE_PHONE_TEL, SITE_REPLY_TIME_COPY } from "@/lib/site";

type ContactQuickLinksProps = {
  /** Where the links sit, for analytics (e.g. "contact_page", "portfolio_closing"). */
  location: string;
  align?: "left" | "center";
  className?: string;
};

export function ContactQuickLinks({ location, align = "left", className = "" }: ContactQuickLinksProps) {
  const pathname = usePathname() ?? "/";
  const centred = align === "center";

  return (
    <div className={`${centred ? "text-center" : ""} ${className}`}>
      <div className={`flex flex-col gap-3 sm:flex-row ${centred ? "sm:justify-center" : ""}`}>
        <a
          href={`tel:${SITE_PHONE_TEL}`}
          onClick={() => trackEvent("phone_click", { page_path: pathname, location })}
          className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full border border-white/25 px-6 py-3 font-bold text-white transition hover:border-accent hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <FaPhoneAlt aria-hidden="true" />
          <span>
            <span className="sr-only">Call </span>
            {SITE_PHONE_DISPLAY}
          </span>
        </a>
        <a
          href={buildWhatsAppHref(pathname)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("whatsapp_click", { page_path: pathname, location })}
          className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-[#25D366] px-6 py-3 font-bold text-white transition hover:bg-[#1ebe5b] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 focus-visible:ring-offset-black"
        >
          <FaWhatsapp className="text-xl" aria-hidden="true" />
          <span>
            WhatsApp us<span className="sr-only"> (opens in a new tab)</span>
          </span>
        </a>
      </div>
      <p className="mt-4 text-sm text-gray-400">{SITE_REPLY_TIME_COPY}</p>
    </div>
  );
}
