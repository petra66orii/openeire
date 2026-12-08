"use client";

import { usePathname } from "next/navigation";
import { FaWhatsapp } from "react-icons/fa";
import { trackEvent } from "@/lib/analytics";
import { SITE_WHATSAPP_NUMBER } from "@/lib/site";

type WhatsAppTopic = "real_estate" | "roof_inspection" | "art_prints" | "licensing" | "general";

const TOPIC_MESSAGES: Record<WhatsAppTopic, string> = {
  real_estate: "Hi OpenÉire, I'm enquiring about property photography and video.",
  roof_inspection: "Hi OpenÉire, I'm enquiring about a drone roof inspection.",
  art_prints: "Hi OpenÉire, I have a question about your art prints.",
  licensing: "Hi OpenÉire, I have a question about licensing your footage or images.",
  general: "Hi OpenÉire, I have a question.",
};

export function getWhatsAppTopic(pathname: string): WhatsAppTopic {
  if (pathname.startsWith("/real-estate/roof") || pathname.includes("roof-inspection")) {
    return "roof_inspection";
  }
  if (pathname.startsWith("/real-estate")) return "real_estate";
  if (pathname.startsWith("/art-prints") || pathname.startsWith("/gallery")) return "art_prints";
  if (pathname.startsWith("/licensing") || pathname.startsWith("/footage")) return "licensing";
  return "general";
}

export function buildWhatsAppHref(pathname: string): string {
  const message = TOPIC_MESSAGES[getWhatsAppTopic(pathname)];
  return `https://wa.me/${SITE_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function WhatsAppButton() {
  const pathname = usePathname() ?? "/";

  return (
    <a
      href={buildWhatsAppHref(pathname)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() =>
        trackEvent("whatsapp_click", {
          page_path: pathname,
          topic: getWhatsAppTopic(pathname),
        })
      }
      aria-label="Message OpenÉire on WhatsApp (opens in a new tab)"
      title="Message us on WhatsApp"
      className="fixed bottom-6 right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform duration-200 hover:scale-105 hover:bg-[#1ebe5b] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:scale-100 print:hidden"
    >
      <FaWhatsapp className="h-8 w-8" aria-hidden="true" />
    </a>
  );
}
