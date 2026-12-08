import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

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
  shouldShowWhatsAppButton,
} from "@/components/WhatsAppButton";

const setViewport = ({
  width,
  height,
  scrollHeight,
  scrollY,
}: {
  width: number;
  height: number;
  scrollHeight: number;
  scrollY: number;
}) => {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
  Object.defineProperty(window, "innerHeight", { configurable: true, value: height });
  Object.defineProperty(window, "scrollY", { configurable: true, value: scrollY });
  Object.defineProperty(document.documentElement, "scrollHeight", {
    configurable: true,
    value: scrollHeight,
  });
};

describe("WhatsAppButton", () => {
  beforeEach(() => {
    navigationMock.pathname = "/";
    analyticsMock.trackEvent.mockReset();
  });

  afterEach(() => {
    cleanup();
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

  it("stays hidden at the top of a long page on a phone until the visitor scrolls", () => {
    setViewport({ width: 375, height: 700, scrollHeight: 3000, scrollY: 0 });
    render(<WhatsAppButton />);
    const link = screen.getByLabelText(/whatsapp/i);
    expect(link.getAttribute("data-visible")).toBe("false");
    expect(link.getAttribute("tabindex")).toBe("-1");

    act(() => {
      setViewport({ width: 375, height: 700, scrollHeight: 3000, scrollY: 400 });
      window.dispatchEvent(new Event("scroll"));
    });
    expect(link.getAttribute("data-visible")).toBe("true");
  });

  it("shows straight away on wide screens and on pages too short to scroll", () => {
    setViewport({ width: 1280, height: 800, scrollHeight: 3000, scrollY: 0 });
    expect(shouldShowWhatsAppButton()).toBe(true);
    setViewport({ width: 375, height: 700, scrollHeight: 760, scrollY: 0 });
    expect(shouldShowWhatsAppButton()).toBe(true);
  });

  it("renders an accessible link that opens a new tab and tracks the click", () => {
    navigationMock.pathname = "/art-prints";
    setViewport({ width: 1280, height: 800, scrollHeight: 3000, scrollY: 0 });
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
