import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  send: vi.fn(),
  consent: vi.fn(),
  track: vi.fn(),
  pathname: "/real-estate",
}));

vi.mock("next/navigation", () => ({ usePathname: () => mocks.pathname }));
vi.mock("@/lib/analytics", () => ({ trackEvent: mocks.track }));
vi.mock("@/components/ui/ToastProvider", () => ({
  useToast: () => ({ showToast: vi.fn() }),
}));
vi.mock("@/lib/api/publicForms", () => ({
  sendContactMessage: mocks.send,
  submitRealEstateEnquiry: vi.fn(),
  getApiErrorMessage: () => "Request failed",
  getApiFieldErrors: () => ({}),
}));
vi.mock("@/lib/iubendaConsent", () => ({
  registerIubendaConsentForm: () => vi.fn(),
  submitIubendaConsentForm: mocks.consent,
}));

import { ContactQuickLinks } from "@/components/contact/ContactQuickLinks";
import { RealEstateEnquirySection } from "@/components/real-estate/RealEstateEnquirySection";
import {
  QUICK_ENQUIRY_SUBJECT,
  RealEstateQuickEnquiry,
  buildQuickEnquiryMessage,
} from "@/components/real-estate/RealEstateQuickEnquiry";
import { buildOpenEireLocalBusinessJsonLd } from "@/lib/seo/jsonLd";

describe("easier contact", () => {
  afterEach(cleanup);

  beforeEach(() => {
    mocks.send.mockReset().mockResolvedValue({ message: "ok" });
    mocks.consent.mockReset();
    mocks.track.mockReset();
    mocks.pathname = "/real-estate";
    window.history.replaceState({}, "", "/real-estate");
    window.HTMLElement.prototype.scrollIntoView = vi.fn();
  });

  it("offers tap-to-call, WhatsApp and the reply-time promise", () => {
    render(<ContactQuickLinks location="test" />);
    const call = screen.getByRole("link", { name: /call 089 246 2909/i });
    expect(call.getAttribute("href")).toBe("tel:+353892462909");
    const whatsapp = screen.getByRole("link", { name: /whatsapp us/i });
    expect(whatsapp.getAttribute("href")).toContain("wa.me/353892462909");
    expect(screen.getByText(/usually reply within a few hours/i)).toBeTruthy();

    call.addEventListener("click", (event) => event.preventDefault());
    fireEvent.click(call);
    expect(mocks.track).toHaveBeenCalledWith("phone_click", { page_path: "/real-estate", location: "test" });
  });

  it("adds the phone number to the local business structured data", () => {
    const data = buildOpenEireLocalBusinessJsonLd({
      name: "OpenÉire Studios",
      url: "https://openeire.ie",
      logo: "https://openeire.ie/logo.png",
      image: "https://openeire.ie/hero.jpg",
      email: "studio@openeire.ie",
    });
    expect(data.telephone).toBe("+353892462909");
  });

  it("sends a quick enquiry through the contact endpoint with phone and area in the message", async () => {
    render(<RealEstateQuickEnquiry onShowFullForm={vi.fn()} />);
    fireEvent.change(screen.getByLabelText(/^name/i), { target: { value: "Mary Auctioneer" } });
    fireEvent.change(screen.getByLabelText(/^email/i), { target: { value: "mary@example.ie" } });
    fireEvent.change(screen.getByLabelText(/^phone/i), { target: { value: "087 123 4567" } });
    fireEvent.change(screen.getByLabelText(/property or area/i), { target: { value: "Athenry" } });
    fireEvent.change(screen.getByLabelText(/^message/i), { target: { value: "Photos and drone next week." } });
    fireEvent.click(screen.getByRole("button", { name: /send enquiry/i }));

    await waitFor(() => expect(mocks.send).toHaveBeenCalledTimes(1));
    expect(mocks.send).toHaveBeenCalledWith({
      name: "Mary Auctioneer",
      email: "mary@example.ie",
      subject: QUICK_ENQUIRY_SUBJECT,
      message: buildQuickEnquiryMessage({
        name: "",
        email: "",
        phone: "087 123 4567",
        location: "Athenry",
        message: "Photos and drone next week.",
      }),
    });
    expect(await screen.findByText(/we've got it/i)).toBeTruthy();
  });

  it("does not send without name, email and message", () => {
    render(<RealEstateQuickEnquiry onShowFullForm={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: /send enquiry/i }));
    expect(mocks.send).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toMatch(/name, email and a short message/i);
  });

  it("starts with the quick form and switches to the full form on request", () => {
    render(<RealEstateEnquirySection />);
    expect(screen.getByText(/tell us about the property/i)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /add all the property details/i }));
    expect(screen.getByText(/scope your property shoot/i)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /quick enquiry instead/i }));
    expect(screen.getByText(/tell us about the property/i)).toBeTruthy();
  });

  it("opens the full form straight away when a package was chosen", () => {
    window.history.replaceState({}, "", "/real-estate?package=pro#enquire");
    render(<RealEstateEnquirySection />);
    expect(screen.getByText(/scope your property shoot/i)).toBeTruthy();
  });
});
