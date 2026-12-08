/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { SwipeHint } from "@/components/marketing/MarketingPage";
import {
  FaFileContract,
  FaGoogle,
  FaHome,
  FaImage,
  FaChevronDown,
  FaStar,
  FaVideo,
} from "react-icons/fa";
import { PUBLIC_IMAGES } from "@/lib/assets";
import {
  REAL_ESTATE_STANDARD_TURNAROUND_COPY,
  REAL_ESTATE_TURNAROUND_CONTEXT,
} from "@/lib/realEstate";
import { DroneQualificationsSection } from "@/components/trust/DroneQualificationsSection";

type BuyerPath = {
  title: string;
  audience: string;
  description: string;
  links: { href: string; label: string }[];
  icon: React.ReactNode;
};

// Business buyers first; the print shop stays visible as its own route.
const buyerPaths: BuyerPath[] = [
  {
    title: "Property media",
    audience: "Estate agents, auctioneers and sellers",
    description:
      "Listing photography, ground and aerial property films and measured floor plans, scoped to the property.",
    links: [
      { href: "/real-estate", label: "Services & prices" },
      { href: "/real-estate/portfolio", label: "Property portfolio" },
    ],
    icon: <FaHome className="h-8 w-8 text-paper" />,
  },
  {
    title: "Commercial filming",
    audience: "Commission a new shoot",
    description:
      "Ground and aerial filming in Galway and the west of Ireland, shot to your brief for a business, venue, event or production.",
    links: [{ href: "/contact", label: "Discuss a shoot" }],
    icon: <FaVideo className="h-8 w-8 text-paper" />,
  },
  {
    title: "Licence Irish footage",
    audience: "Use an existing clip or image",
    description:
      "Rights-managed aerial footage and images from Ireland for brands, agencies, filmmakers and editorial projects.",
    links: [
      { href: "/footage", label: "Browse clips" },
      { href: "/licensing", label: "How licensing works" },
    ],
    icon: <FaFileContract className="h-8 w-8 text-paper" />,
  },
  {
    title: "Fine art prints",
    audience: "For homes, offices and gifts",
    description:
      "Aerial and landscape prints of Ireland, made to order for collectors, interiors and thoughtful gifts.",
    links: [{ href: "/art-prints", label: "Shop prints" }],
    icon: <FaImage className="h-8 w-8 text-paper" />,
  },
];

const googleReviewLinks = {
  readMore:
    "https://www.google.com/maps/search/?api=1&query=Open%C3%89ire%20Studios",
  leaveReview:
    "https://www.google.com/search?q=Open%C3%89ire+Studios+Google+review",
};

const featuredGoogleReviews = [
  {
    reviewer: "James Bermingham",
    rating: 5,
    snippet: "Beautiful Photography. Easy to order.",
  },
  {
    reviewer: "Barbie",
    rating: 5,
    snippet:
      "Excellent service, very welcoming people, and great quality work. Great experience and I would definitely recommend!",
  },
  {
    reviewer: "Luisa Narea",
    rating: 5,
    snippet:
      "It was a truly pleasant experience working with the team at OpenEire Studios. The quality of their products is at a premium level, and their professionalism really stands out.",
  },
];

function GoogleStarRating({ rating }: { rating: number }) {
  return (
    <div
      className="flex items-center gap-1 text-accent"
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <FaStar
          key={index}
          className={index < rating ? "h-4 w-4" : "h-4 w-4 text-white/20"}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

export function HomeHeroSection() {
  return (
    <section
      className="relative flex min-h-screen items-center justify-center overflow-x-hidden text-center"
      style={{
        minHeight: "100svh",
        boxSizing: "border-box",
        paddingTop: "calc(var(--site-header-height, 0px) + 1rem)",
        paddingBottom: "2rem",
      }}
    >
      <div className="absolute inset-0 z-0">
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          poster={PUBLIC_IMAGES.heroPoster}
          className="hero-motion-video absolute left-0 top-0 h-full w-full object-cover"
        >
          <source src="/hero-bg.mp4" type="video/mp4" />
        </video>
        <img
          src={PUBLIC_IMAGES.heroPoster}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          decoding="async"
          className="hero-motion-poster absolute left-0 top-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-dark/40 mix-blend-multiply" />
        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-black/30" />
      </div>

      <div className="animate-fade-in-up relative z-10 mx-auto w-full max-w-5xl px-4 sm:px-6">
        <div className="glass rounded-3xl border border-white/10 bg-black/20 px-5 py-10 shadow-2xl backdrop-blur-md sm:px-6 sm:py-12 md:px-12 md:py-20">
          <span className="mb-6 inline-block rounded-full border border-accent/60 bg-black/40 px-4 py-1 text-xs font-bold tracking-widest text-accent shadow-sm">
            Galway {"\u2022"} West of Ireland
          </span>

          <h1 className="mx-auto mb-6 max-w-4xl font-serif text-3xl font-bold leading-tight text-white drop-shadow-md sm:text-5xl md:text-6xl">
            Property photography and aerial filming across Galway and the
            west of Ireland
          </h1>

          <p className="mx-auto mb-10 max-w-2xl font-sans text-base font-light leading-relaxed text-gray-100 drop-shadow-sm sm:text-lg md:text-xl">
            Listing photography, property films and aerial footage, with
            ground-only coverage when it suits the job.
          </p>

          <div className="flex flex-col items-center justify-center gap-4 font-sans sm:flex-row sm:flex-wrap sm:gap-5">
            <Link
              href="/real-estate#enquire"
              className="w-full max-w-xs rounded-full border border-transparent bg-brand-700 px-8 py-4 font-bold text-white shadow-lg shadow-brand-700/40 transition-all hover:scale-105 hover:bg-brand-800 sm:w-auto"
            >
              Request a quote
            </Link>

            <Link
              href="/real-estate/portfolio"
              className="w-full max-w-xs rounded-full border border-white/20 bg-black/20 px-8 py-4 font-medium text-white backdrop-blur-sm transition-all hover:border-white hover:bg-white/30 sm:w-auto"
            >
              See our work
            </Link>
          </div>

          <p className="mt-8 text-sm text-gray-200">
            Looking for a print?{" "}
            <Link
              href="/art-prints"
              className="font-semibold text-white underline decoration-accent underline-offset-4 hover:text-accent"
            >
              Shop fine art prints
            </Link>
          </p>
        </div>
      </div>
      <div className="pointer-events-none absolute bottom-0 left-0 z-20 h-20 w-full bg-linear-to-t from-dark to-transparent md:h-48" />
    </section>
  );
}

export function HomeGoogleReviewsSection() {
  return (
    <section className="bg-dark py-20 text-white lg:py-24">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
          <div>
            <div className="mb-5 inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-bold text-white">
              <FaGoogle className="text-lg text-accent" aria-hidden="true" />
              Google Reviews
            </div>
            <h2 className="font-serif text-3xl font-bold leading-tight md:text-4xl">
              Trusted by customers on Google
            </h2>
            <p className="mt-5 max-w-2xl leading-relaxed text-gray-300">
              Real feedback from people who ordered from or worked with Open
              {"\u00c9"}ire Studios.
            </p>
            <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/4 px-4 py-3">
                <GoogleStarRating rating={5} />
                <span className="text-sm font-semibold text-white">
                  5.0 on Google, based on 6 reviews
                </span>
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {featuredGoogleReviews.map((review) => (
              <article
                key={review.reviewer}
                className="rounded-2xl border border-white/10 bg-white/4 p-5 shadow-xl shadow-black/20"
              >
                <GoogleStarRating rating={review.rating} />
                <blockquote className="mt-4 text-sm leading-7 text-gray-200">
                  &quot;{review.snippet}&quot;
                </blockquote>
                <p className="mt-5 text-sm font-bold text-white">
                  {review.reviewer}
                </p>
                <p className="mt-1 text-xs uppercase tracking-widest text-gray-500">
                  Google review
                </p>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-8 sm:flex-row sm:items-center">
          <Link
            href={googleReviewLinks.readMore}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex justify-center rounded-full bg-white px-6 py-3 text-sm font-bold text-black transition-colors hover:bg-brand-500"
          >
            Read more reviews on Google
          </Link>
          <Link
            href={googleReviewLinks.leaveReview}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex justify-center rounded-full border border-white/20 px-6 py-3 text-sm font-bold text-white transition-colors hover:border-brand-500 hover:text-brand-500"
          >
            Leave a review
          </Link>
        </div>
      </div>
    </section>
  );
}

export function HomeServicesSection() {
  return (
    <section className="bg-dark py-20 lg:py-24" aria-labelledby="home-paths-title">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-accent">
            What do you need?
          </span>
          <h2
            id="home-paths-title"
            className="mb-5 mt-3 font-serif text-3xl font-bold text-white md:text-4xl"
          >
            Choose the route that fits your job
          </h2>
          <p className="font-sans leading-relaxed text-gray-400">
            Commissioning a new shoot and licensing an existing clip are
            different things, so each has its own route.
          </p>
        </div>

        <SwipeHint className="md:hidden" />
        <div className="mobile-snap-row grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          {buyerPaths.map((path) => (
            <article
              key={path.title}
              className="mobile-snap-card flex flex-col rounded-2xl border border-gray-700 bg-dark p-7 shadow-sm"
            >
              <div className="mb-5 inline-flex w-fit rounded-2xl bg-brand-500 p-3">
                {path.icon}
              </div>
              <h3 className="font-serif text-xl font-bold text-white">
                {path.title}
              </h3>
              <p className="mt-1 text-xs font-bold uppercase tracking-widest text-accent">
                {path.audience}
              </p>
              <p className="mb-6 mt-4 text-sm leading-relaxed text-gray-400">
                {path.description}
              </p>
              <ul className="mt-auto space-y-2">
                {path.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex items-center text-sm font-bold uppercase tracking-wide text-brand-500 transition-colors hover:text-accent rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                    >
                      {link.label} <span aria-hidden="true" className="ml-2 text-lg">&rarr;</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

// Only markers already substantiated elsewhere on the site
// (DroneQualificationsSection and the Google reviews block).
const trustMarkers = [
  "IAA-registered drone operator",
  "EASA A1/A3 and A2 certified",
  "Insured with Coverdrone",
  "5.0 on Google from 6 reviews",
];

export function HomeTrustStrip() {
  return (
    <section aria-label="Credentials" className="border-y border-white/10 bg-black">
      <ul className="container mx-auto grid grid-cols-2 gap-x-4 gap-y-3 px-4 py-5 text-center text-xs font-semibold uppercase tracking-wider text-gray-300 sm:text-sm md:grid-cols-4 lg:px-8">
        {trustMarkers.map((marker) => (
          <li key={marker}>{marker}</li>
        ))}
      </ul>
    </section>
  );
}

const CRAUGHWELL_CASE_STUDY =
  "/blog/behind-the-shoot-photography-film-and-agent-led-video-in-craughwell";

export function HomeCaseStudySection() {
  return (
    <section className="bg-dark pb-20 lg:pb-24" aria-labelledby="home-case-study-title">
      <div className="container mx-auto px-4 lg:px-8">
        <article className="grid gap-8 rounded-[2rem] border border-white/10 bg-white/4 p-7 md:grid-cols-[1fr_1fr] md:p-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-accent">
              Case study {"\u00b7"} Craughwell, Co. Galway {"\u00b7"} August 2026
            </p>
            <h2
              id="home-case-study-title"
              className="mt-3 font-serif text-2xl font-bold leading-tight text-white md:text-3xl"
            >
              One listing, four formats from a single shoot
            </h2>
            <p className="mt-4 leading-relaxed text-gray-300">
              A listing has to show the rooms, the layout and the setting.
              This shoot covered each one, plus a vertical video presented by
              the agent handling the sale.
            </p>
            <Link
              href={CRAUGHWELL_CASE_STUDY}
              className="mt-6 inline-flex rounded-full bg-white px-6 py-3 text-sm font-bold text-black transition-colors hover:bg-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Read the case study
            </Link>
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400">
              Delivered
            </h3>
            <ul className="mt-4 space-y-3 text-gray-200">
              {[
                "Ground and aerial photographs",
                "A combined ground-and-aerial property film",
                "An agent-led vertical social video",
                "A measured 2D floor plan",
              ].map((item) => (
                <li key={item} className="flex gap-3">
                  <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-accent" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </article>
      </div>
    </section>
  );
}

export function HomeCertsSection() {
  return <DroneQualificationsSection variant="concise" />;
}

// Answers reuse wording already published on /real-estate, so the homepage
// makes no new claims. Keep them in sync if those pages change.
export const homeFaqs = [
  {
    question: "Which areas do you cover?",
    answer:
      "Galway is our primary service county. We also cover suitable shoots across Mayo, Roscommon, Sligo and Leitrim. Travel beyond 40 kilometres from our base is charged at €0.50 per kilometre.",
  },
  {
    question: "How quickly will I receive the property media?",
    answer: `${REAL_ESTATE_STANDARD_TURNAROUND_COPY} ${REAL_ESTATE_TURNAROUND_CONTEXT}`,
  },
  {
    question: "Are you qualified and insured to fly commercially?",
    answer:
      "Yes. OpenÉire Studios is registered with the Irish Aviation Authority, our pilot holds EASA A1/A3 and A2 certificates, and we carry commercial drone insurance through Coverdrone with public-liability cover of up to €6.5 million per occurrence.",
  },
  {
    question: "What happens if the weather is unsuitable for flying?",
    answer:
      "Drone work depends on weather, site conditions and airspace. Where conditions fall outside safe operating limits, we offer one reschedule at no additional cost. Further reschedules may incur a fee.",
  },
  {
    question: "Can I license existing footage instead of booking a shoot?",
    answer:
      "Yes. Our Irish aerial clips and images are licensed separately from commissioned work. Browse the footage library or read how licensing works before you buy.",
  },
];

export function HomeFaqSection() {
  return (
    <section className="bg-dark py-20 lg:py-24" aria-labelledby="home-faq-title">
      <div className="container mx-auto max-w-4xl px-4 lg:px-8">
        <h2
          id="home-faq-title"
          className="font-serif text-3xl font-bold text-white md:text-4xl"
        >
          Common questions
        </h2>
        <div className="mt-8 space-y-4">
          {homeFaqs.map((item) => (
            <details
              key={item.question}
              className="group rounded-2xl border border-white/10 bg-gray-950 p-5"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-white">
                {item.question}
                <FaChevronDown
                  className="shrink-0 text-brand-500 transition group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-4 leading-relaxed text-gray-300">{item.answer}</p>
            </details>
          ))}
        </div>
        <p className="mt-8 text-sm text-gray-400">
          More on property shoots in the{" "}
          <Link href="/real-estate#faqs" className="font-semibold text-white underline underline-offset-4 hover:text-accent">
            property media FAQ
          </Link>
          , or{" "}
          <Link href="/contact" className="font-semibold text-white underline underline-offset-4 hover:text-accent">
            ask us directly
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
