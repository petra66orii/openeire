"use client";

import { useEffect, useState } from "react";
import { RealEstateEnquiryForm } from "@/components/real-estate/RealEstateEnquiryForm";
import { RealEstateQuickEnquiry } from "@/components/real-estate/RealEstateQuickEnquiry";

export const FULL_FORM_HASH = "#enquire-details";

/**
 * Shows the short enquiry form first. Visitors who already know what they want
 * (or arrive from a package link / #enquire-details) get the full scoping form.
 */
export function RealEstateEnquirySection() {
  const [mode, setMode] = useState<"quick" | "full">("quick");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("package") || window.location.hash === FULL_FORM_HASH) {
      setMode("full");
    }
  }, []);

  const scrollToEnquiry = () =>
    requestAnimationFrame(() => document.getElementById("enquire")?.scrollIntoView({ block: "start" }));

  if (mode === "full") {
    return (
      <RealEstateEnquiryForm
        onSwitchToQuick={() => {
          setMode("quick");
          scrollToEnquiry();
        }}
      />
    );
  }

  return (
    <RealEstateQuickEnquiry
      onShowFullForm={() => {
        setMode("full");
        scrollToEnquiry();
      }}
    />
  );
}
