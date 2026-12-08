import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { metadata } from "@/app/page";
import {
  HomeCaseStudySection,
  HomeFaqSection,
  HomeHeroSection,
  HomeServicesSection,
  HomeTrustStrip,
} from "@/components/home/HomeSections";

afterEach(cleanup);

const hrefOf = (name: RegExp | string, root: HTMLElement = document.body) =>
  within(root).getByRole("link", { name }).getAttribute("href");

describe("homepage positioning", () => {
  it("leads with property and aerial work and routes the hero actions", () => {
    render(<HomeHeroSection />);
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /property photography and aerial filming across galway and the west of ireland/i,
      }),
    ).toBeTruthy();
    expect(hrefOf("Request a quote")).toBe("/real-estate#enquire");
    expect(hrefOf("See our work")).toBe("/real-estate/portfolio");
    expect(hrefOf("Shop fine art prints")).toBe("/art-prints");
  });

  it("keeps commissioning, licensing and prints on separate routes", () => {
    render(<HomeServicesSection />);
    const card = (title: string) =>
      screen.getByRole("heading", { level: 3, name: title }).closest("article") as HTMLElement;

    expect(hrefOf(/services & prices/i, card("Property media"))).toBe("/real-estate");
    expect(hrefOf(/discuss a shoot/i, card("Commercial filming"))).toBe("/contact");
    expect(hrefOf(/browse clips/i, card("Licence Irish footage"))).toBe("/footage");
    expect(hrefOf(/how licensing works/i, card("Licence Irish footage"))).toBe("/licensing");
    expect(hrefOf(/shop prints/i, card("Fine art prints"))).toBe("/art-prints");
  });

  it("links the Craughwell case study without restating it", () => {
    render(<HomeCaseStudySection />);
    expect(hrefOf(/read the case study/i)).toBe(
      "/blog/behind-the-shoot-photography-film-and-agent-led-video-in-craughwell",
    );
    expect(screen.queryByText(/3d/i)).toBeNull();
  });

  it("keeps roof inspections off the homepage", () => {
    render(
      <>
        <HomeHeroSection />
        <HomeTrustStrip />
        <HomeServicesSection />
        <HomeCaseStudySection />
        <HomeFaqSection />
      </>,
    );
    expect(document.body.textContent).not.toMatch(/roof/i);
  });

  it("aligns the page title with the new positioning", () => {
    expect(String(metadata.title)).toMatch(/property photography & aerial filming in galway/i);
  });

  it("answers coverage, turnaround and insurance in the FAQ", () => {
    render(<HomeFaqSection />);
    for (const q of [/which areas/i, /how quickly/i, /insured/i, /weather/i, /license existing footage/i]) {
      expect(screen.getByText(q, { selector: "summary" })).toBeTruthy();
    }
    expect(hrefOf(/property media faq/i)).toBe("/real-estate#faqs");
  });
});
