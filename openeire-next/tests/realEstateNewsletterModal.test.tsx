import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  pathname: "/real-estate/portfolio",
  signup: vi.fn(),
  consent: vi.fn(),
  track: vi.fn(),
}));

vi.mock("next/navigation", () => ({ usePathname: () => mocks.pathname }));
vi.mock("@/lib/analytics", () => ({ trackEvent: mocks.track }));
vi.mock("@/lib/api/publicForms", () => ({
  newsletterSignup: mocks.signup,
  getApiErrorMessage: () => "Request failed",
}));
vi.mock("@/lib/iubendaConsent", () => ({
  submitIubendaConsentSnapshot: mocks.consent,
}));

import {
  RE_DISMISSED_UNTIL_KEY,
  RE_NEWSLETTER_SOURCE,
  RE_SUBSCRIBED_KEY,
  RealEstateNewsletterModal,
  isRealEstatePath,
} from "@/components/newsletter/RealEstateNewsletterModal";

describe("real-estate newsletter modal", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    mocks.pathname = "/real-estate/portfolio";
    mocks.signup.mockReset().mockResolvedValue({ email: "a@b.ie" });
    mocks.track.mockReset();
    mocks.consent.mockReset();
    // jsdom does not implement native modal behavior. The browser owns the
    // top-layer/inert behavior; these shims let us test our open/close glue.
    Object.defineProperties(HTMLDialogElement.prototype, {
      showModal: { configurable: true, value(this: HTMLDialogElement) { this.open = true; } },
      close: { configurable: true, value(this: HTMLDialogElement) { this.open = false; } },
    });
    window.scrollTo = vi.fn();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    Reflect.deleteProperty(HTMLDialogElement.prototype, "showModal");
    Reflect.deleteProperty(HTMLDialogElement.prototype, "close");
  });

  it("only targets real-estate pages", () => {
    expect(isRealEstatePath("/real-estate")).toBe(true);
    expect(isRealEstatePath("/real-estate/portfolio")).toBe(true);
    expect(isRealEstatePath("/real-estate-agents")).toBe(false);
    expect(isRealEstatePath("/art-prints")).toBe(false);
    expect(isRealEstatePath("/")).toBe(false);
  });

  it("opens after a delay on the portfolio with property tips, not the print discount", () => {
    render(<RealEstateNewsletterModal />);
    expect(screen.queryByRole("dialog")).toBeNull();
    act(() => vi.advanceTimersByTime(15_000));
    const dialog = screen.getByRole("dialog");
    expect(dialog.textContent).toMatch(/property marketing tips/i);
    expect(dialog.textContent).not.toMatch(/10%|WELCOME10|art print/i);
  });

  it("never opens on non-real-estate pages", () => {
    mocks.pathname = "/art-prints";
    render(<RealEstateNewsletterModal />);
    act(() => vi.advanceTimersByTime(60_000));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("stays closed after being dismissed or joined", () => {
    localStorage.setItem(RE_DISMISSED_UNTIL_KEY, String(Date.now() + 60_000));
    const { unmount } = render(<RealEstateNewsletterModal />);
    act(() => vi.advanceTimersByTime(20_000));
    expect(screen.queryByRole("dialog")).toBeNull();
    unmount();

    localStorage.clear();
    localStorage.setItem(RE_SUBSCRIBED_KEY, "1");
    render(<RealEstateNewsletterModal />);
    act(() => vi.advanceTimersByTime(20_000));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("is not affected by the art-print modal's dismissal", () => {
    localStorage.setItem("openeire:newsletter-modal-dismissed-until", String(Date.now() + 60_000));
    localStorage.setItem("openeire:newsletter-modal-subscribed", "1");
    render(<RealEstateNewsletterModal />);
    act(() => vi.advanceTimersByTime(15_000));
    expect(screen.getByRole("dialog")).toBeTruthy();
  });

  it("signs up with the real-estate source and remembers it", async () => {
    render(<RealEstateNewsletterModal />);
    act(() => vi.advanceTimersByTime(15_000));
    fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: "agent@agency.ie" } });
    vi.useRealTimers();
    fireEvent.click(screen.getByRole("button", { name: /send me the tips/i }));
    await waitFor(() =>
      expect(mocks.signup).toHaveBeenCalledWith({ email: "agent@agency.ie", source: RE_NEWSLETTER_SOURCE }),
    );
    expect(await screen.findByText(/you're on the list/i)).toBeTruthy();
    expect(localStorage.getItem(RE_SUBSCRIBED_KEY)).toBe("1");
  });
  it("moves focus into the dialog and restores it when cancelled", () => {
    render(<><button type="button">View packages</button><RealEstateNewsletterModal /></>);
    const previous = screen.getByRole("button", { name: "View packages" });
    previous.focus();
    act(() => vi.advanceTimersByTime(15_000));
    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInstanceOf(HTMLDialogElement);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Close property tips signup" }));
    fireEvent(dialog, new Event("cancel", { cancelable: true }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(previous);
  });

  it("defers opening until focus leaves the enquiry fields", () => {
    render(<><form><input aria-label="Your name" /><input aria-label="Your number" /></form><button type="button">Packages</button><RealEstateNewsletterModal /></>);
    screen.getByRole("textbox", { name: "Your name" }).focus();
    act(() => vi.advanceTimersByTime(15_000));
    expect(screen.queryByRole("dialog")).toBeNull();
    screen.getByRole("textbox", { name: "Your number" }).focus();
    act(() => vi.advanceTimersByTime(1));
    expect(screen.queryByRole("dialog")).toBeNull();
    screen.getByRole("button", { name: "Packages" }).focus();
    act(() => vi.advanceTimersByTime(1));
    expect(screen.getByRole("dialog")).toBeTruthy();
  });

  it("records the successful submission's consent even after the pop-up closes", async () => {
    let finish!: (value: { email: string }) => void;
    mocks.signup.mockReturnValueOnce(new Promise((resolve) => { finish = resolve; }));
    render(<RealEstateNewsletterModal />);
    act(() => vi.advanceTimersByTime(15_000));
    const address = screen.getByRole("textbox", { name: /email address/i });
    fireEvent.change(address, { target: { value: "agent@example.ie" } });
    fireEvent.click(screen.getByRole("button", { name: /send me the tips/i }));
    fireEvent.change(address, { target: { value: "different@example.ie" } });
    fireEvent.click(screen.getByRole("button", { name: /maybe later/i }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(mocks.consent).not.toHaveBeenCalled();
    await act(async () => { finish({ email: "agent@example.ie" }); });
    expect(mocks.consent).toHaveBeenCalledExactlyOnceWith({
      email: "agent@example.ie",
      preferences: { newsletter: true },
      proof: {
        content: JSON.stringify({ email: "agent@example.ie", newsletter_consent: true, source: RE_NEWSLETTER_SOURCE }),
        form: expect.stringContaining("Send me the tips"),
      },
    });
    expect(localStorage.getItem(RE_SUBSCRIBED_KEY)).toBe("1");
  });

  it("does not record consent if the signup request fails", async () => {
    mocks.signup.mockRejectedValueOnce(new Error("Unavailable"));
    render(<RealEstateNewsletterModal />);
    act(() => vi.advanceTimersByTime(15_000));
    fireEvent.change(screen.getByRole("textbox", { name: /email address/i }), { target: { value: "agent@example.ie" } });
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: /send me the tips/i })); });
    expect(screen.getByRole("alert").textContent).toBe("Request failed");
    expect(mocks.consent).not.toHaveBeenCalled();
    expect(localStorage.getItem(RE_SUBSCRIBED_KEY)).toBeNull();
  });

});
