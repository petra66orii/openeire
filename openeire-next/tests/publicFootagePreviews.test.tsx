import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import FootagePage from "@/app/footage/page";
import { DigitalGalleryClient } from "@/components/gallery/DigitalGalleryClient";
import { GalleryGateClient } from "@/components/gallery/GalleryGateClient";
import { PublicFootagePreviews } from "@/components/gallery/PublicFootagePreviews";
import * as previews from "@/lib/gallery/publicFootagePreviews";

const { replace, fetchPrivateGallery, requestGalleryAccess } = vi.hoisted(() => ({
  replace: vi.fn(),
  fetchPrivateGallery: vi.fn(),
  requestGalleryAccess: vi.fn(),
}));
const searchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  usePathname: () => "/gallery/digital",
  useRouter: () => ({ replace }),
  useSearchParams: () => searchParams,
}));
vi.mock("@/components/auth/AuthProvider", () => ({
  useAuth: () => ({ isAuthenticated: false, isLoading: false, user: null }),
}));
vi.mock("@/components/ui/ToastProvider", () => ({
  useToast: () => ({ showToast: vi.fn() }),
}));
vi.mock("@/lib/api/gallery", () => ({
  getProtectedDigitalGalleryItems: fetchPrivateGallery,
}));
vi.mock("@/lib/api/galleryAccess", () => ({
  requestGalleryAccess,
  verifyGalleryAccess: vi.fn(),
}));

const teaser: previews.PublicFootagePreview = {
  slug: "coast",
  title: "Coastal test teaser",
  description: "An aerial view along a rocky shoreline.",
  videoPath: "/previews/footage/coast.mp4",
  posterPath: "/previews/footage/coast.webp",
};

afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

describe("public footage and private access entry", () => {
  it("renders a useful empty state on the public page without loading media", () => {
    vi.spyOn(previews, "getPublicFootagePreviews").mockReturnValue([]);
    render(<FootagePage />);
    expect(screen.getByRole("link", { name: "Watch Footage" }).getAttribute("href"))
      .toBe("#public-previews");
    const section = screen.getByRole("region", { name: "Public footage previews" });
    expect(section.id).toBe("public-previews");
    expect(section.querySelector("video")).toBeNull();
    expect(within(section).getByRole("link", { name: "Ask about a footage brief" }).getAttribute("href"))
      .toBe("/contact");
    expect(within(section).getByRole("link", { name: "Request full gallery access" }).getAttribute("href"))
      .toBe(previews.GALLERY_ACCESS_PATH);
    expect(fetchPrivateGallery).not.toHaveBeenCalled();
  });

  it("renders an allowlisted teaser without autoplay or preloading its video", () => {
    vi.spyOn(previews, "getPublicFootagePreviews").mockReturnValue([teaser]);
    const { container } = render(<PublicFootagePreviews />);
    const video = container.querySelector("video")!;
    expect(video.preload).toBe("none");
    expect(video.autoplay).toBe(false);
    expect(video.controls).toBe(true);
    expect(video.getAttribute("poster")).toBe(teaser.posterPath);
    expect(video.querySelector("source")?.getAttribute("src")).toBe(teaser.videoPath);
    expect(screen.getByText(teaser.description)).toBeTruthy();
    expect(fetchPrivateGallery).not.toHaveBeenCalled();
  });

  it.each([
    "/gallery/digital/original.mp4",
    "/api/private/original.mp4",
    "/previews/footage/../original.mp4",
    "/previews/footage/wrong.mp4?token=private",
    "https://media.openeire.ie/previews/footage/test.mp4",
    "//example.test/previews/footage/test.mp4",
  ])("excludes non-public or qualified source paths: %s", (videoPath) => {
    expect(previews.getPublicFootagePreviews([{ ...teaser, videoPath }])).toEqual([]);
  });

  it("permits dedicated same-origin teaser paths and rejects external posters", () => {
    expect(previews.getPublicFootagePreviews([teaser])).toEqual([teaser]);
    expect(previews.getPublicFootagePreviews([{ ...teaser, posterPath: "/gallery/private.webp" }]))
      .toEqual([]);
  });

  it("offers a public exit on the anonymous gate and retains the email-code and account options", () => {
    render(<GalleryGateClient />);
    expect(screen.getByRole("link", { name: "Back to footage" }).getAttribute("href"))
      .toBe(previews.FOOTAGE_PREVIEWS_PATH);
    expect(screen.getByRole("button", { name: "Request Access Code" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Sign In" }).getAttribute("href")).toContain("/login?");
    expect(screen.getByRole("link", { name: "Create Account" }).getAttribute("href")).toContain("/register?");
    expect(requestGalleryAccess).not.toHaveBeenCalled();
  });

  it("still redirects a signed-out visitor from the digital library without fetching private items", () => {
    render(<DigitalGalleryClient />);
    expect(replace).toHaveBeenCalledWith("/gallery-gate?next=%2Fgallery%2Fdigital");
    expect(fetchPrivateGallery).not.toHaveBeenCalled();
  });
});
