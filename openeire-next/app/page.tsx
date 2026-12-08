import { JsonLd } from "@/components/JsonLd";
import {
  HomeCaseStudySection,
  HomeCertsSection,
  HomeFaqSection,
  HomeGoogleReviewsSection,
  HomeHeroSection,
  HomeServicesSection,
  HomeTrustStrip,
} from "@/components/home/HomeSections";
import {
  DEFAULT_SOCIAL_IMAGE_PATH,
  ORGANIZATION_LOGO_PATH,
  SITE_ALTERNATE_NAMES,
  SITE_CONTACT_EMAIL,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_NAME_ASCII,
  buildAbsoluteUrl,
  getOfficialSameAsLinks,
} from "@/lib/site";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildOpenEireLocalBusinessJsonLd,
  buildOrganizationJsonLd,
  buildWebsiteJsonLd,
} from "@/lib/seo/jsonLd";

export const metadata = buildPageMetadata({
  title: "Property Photography & Aerial Filming in Galway | OpenÉire Studios",
  description:
    "Listing photography, property films and aerial filming across Galway and the west of Ireland. Commercial shoots, Irish footage licensing and fine art prints.",
  path: "/",
});

export default function Home() {
  return (
    <>
      <JsonLd
        data={[
          buildOrganizationJsonLd({
            name: SITE_NAME,
            alternateName: SITE_NAME_ASCII,
            url: buildAbsoluteUrl("/"),
            logo: buildAbsoluteUrl(ORGANIZATION_LOGO_PATH),
            description: SITE_DESCRIPTION,
            contactEmail: SITE_CONTACT_EMAIL,
            sameAs: getOfficialSameAsLinks(),
          }),
          buildOpenEireLocalBusinessJsonLd({
            name: SITE_NAME,
            alternateName: SITE_NAME_ASCII,
            url: buildAbsoluteUrl("/"),
            logo: buildAbsoluteUrl(ORGANIZATION_LOGO_PATH),
            image: buildAbsoluteUrl(DEFAULT_SOCIAL_IMAGE_PATH),
            email: SITE_CONTACT_EMAIL,
            sameAs: getOfficialSameAsLinks(),
          }),
          buildWebsiteJsonLd({
            name: SITE_NAME,
            alternateName: SITE_ALTERNATE_NAMES,
            url: buildAbsoluteUrl("/"),
          }),
        ]}
      />
      <HomeHeroSection />
      <HomeTrustStrip />
      <HomeServicesSection />
      <HomeCaseStudySection />
      <HomeGoogleReviewsSection />
      <HomeCertsSection />
      <HomeFaqSection />
    </>
  );
}
