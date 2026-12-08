import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import LicensingPage from "@/app/licensing/page";
import { HomeServicesSection } from "@/components/home/HomeSections";
import { Navbar } from "@/components/layout/Navbar";
import { GALLERY_ACCESS_PATH } from "@/lib/gallery/publicFootagePreviews";

vi.mock("next/navigation", () => ({ usePathname: () => "/footage" }));
vi.mock("@/components/auth/AuthProvider", () => ({
  useAuth: () => ({ isAuthenticated: false, isLoading: false, user: null }),
}));
vi.mock("@/components/cart/CartBadge", () => ({ CartBadge: () => null }));

afterEach(cleanup);

describe("public footage navigation", () => {
  it("makes Footage a standalone desktop link next to Services", () => {
    render(<Navbar />);
    const link = screen.getByRole("link", { name: "Footage" });
    const services = screen.getByRole("button", { name: "Services" });
    expect(link.getAttribute("href")).toBe("/footage");
    expect(link.getAttribute("aria-current")).toBe("page");
    expect(services.parentElement?.nextElementSibling).toBe(link);
  });

  it("shows Footage in the mobile menu without opening Services", () => {
    render(<Navbar />);
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const mobileMenu = document.getElementById("mobile-nav");
    expect(mobileMenu).not.toBeNull();
    const menu = within(mobileMenu!);
    expect(menu.getByRole("button", { name: "Services" }).getAttribute("aria-expanded"))
      .toBe("false");
    const link = menu.getByRole("link", { name: "Footage" });
    expect(link.getAttribute("href")).toBe("/footage");
    expect(link.getAttribute("aria-current")).toBe("page");
    link.addEventListener("click", (event) => event.preventDefault());
    fireEvent.click(link);
    expect(document.getElementById("mobile-nav")).toBeNull();
  });

  it("gives licensing visitors public browsing and explicitly separate private access", () => {
    render(<LicensingPage />);
    const browse = screen.getAllByRole("link", { name: "Browse Footage" });
    expect(browse).toHaveLength(2);
    expect(browse.every((link) => link.getAttribute("href") === "/footage")).toBe(true);
    const access = screen.getAllByRole("link", { name: /request full gallery access/i });
    expect(access).toHaveLength(2);
    expect(access.every((link) => link.getAttribute("href") === GALLERY_ACCESS_PATH)).toBe(true);
  });

  it("sends the existing homepage clips CTA to public footage", () => {
    render(<HomeServicesSection />);
    expect(screen.getByRole("link", { name: /browse clips/i }).getAttribute("href")).toBe("/footage");
  });
});
