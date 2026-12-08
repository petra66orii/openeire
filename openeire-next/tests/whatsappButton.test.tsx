import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const navigationMock = vi.hoisted(() => ({ pathname: "/" }));
vi.mock("next/navigation", () => ({
  usePathname: () => navigationMock.pathname,
}));

const analyticsMock = vi.hoisted(() => ({ trackEvent: vi.fn() }));
vi.mock("@/lib/analytics", () => ({ trackEvent: analyticsMock.trackEvent }));

import {
  WhatsAppButton,
  buildWhatsAppHref,
  getWhatsAppTopic,
} from "@/components/WhatsAppButton";

describe("WhatsAppButton", () => {
  beforeEach(() => {
    navigationMock.pathname = "/";
    analyticsMock.trackEvent.mockReset();
  });

  it("picks a topic from the page", () => {
    expect(getWhatsAppTopic("/real-estate/portfolio")).toBe("real_estate");
    expect(getWhatsAppTopic("/real-estate/roof-inspections")).toBe("roof_inspection");
    expect(getWhatsAppTopic("/art-prints/some-print")).toBe("art_prints");
    expect(getWhatsAppTopic("/licensing")).toBe("licensing");
    expect(getWhatsAppTopic("/blog/post")).toBe("general");
  });

  it("links to wa.me with the business number and an encoded message", () => {
    const href = buildWhatsAppHref("/real-estate");
    expect(href.startsWith("https://wa.me/353892462909?text=")).toBe(true);
    expect(decodeURIComponent(href.split("text=")[1])).toContain("property photography");
  });

  it("renders an accessible link that opens a new tab and tracks the click", () => {
    navigationMock.pathname = "/art-prints";
    render(<WhatsAppButton />);
    const link = screen.getByRole("link", { name: /whatsapp/i });
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toContain("noopener");
    fireEvent.click(link);
    expect(analyticsMock.trackEvent).toHaveBeenCalledWith("whatsapp_click", {
      page_path: "/art-prints",
      topic: "art_prints",
    });
  });
});
