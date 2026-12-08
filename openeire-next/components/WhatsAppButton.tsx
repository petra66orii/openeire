"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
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

// On phones the button would sit over hero text, so it only appears once the
// visitor scrolls. Wider screens have room for it straight away.
const SCROLL_REVEAL_PX = 120;
const ALWAYS_SHOW_MIN_WIDTH_PX = 768;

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

export function shouldShowWhatsAppButton(): boolean {
  if (typeof window === "undefined") return false;
  if (window.innerWidth >= ALWAYS_SHOW_MIN_WIDTH_PX) return true;
  if (window.scrollY > SCROLL_REVEAL_PX) return true;
  // A page too short to scroll past the threshold would otherwise never show it.
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  return scrollable <= SCROLL_REVEAL_PX;
}

export function WhatsAppButton() {
  const pathname = usePathname() ?? "/";
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const update = () => setIsVisible(shouldShowWhatsAppButton());
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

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
      aria-hidden={!isVisible}
      tabIndex={isVisible ? 0 : -1}
      data-visible={isVisible}
      title="Message us on WhatsApp"
      className={`fixed bottom-6 right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-all duration-300 hover:scale-105 hover:bg-[#1ebe5b] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:scale-100 print:hidden ${
        isVisible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <FaWhatsapp className="h-8 w-8" aria-hidden="true" />
    </a>
  );
}
