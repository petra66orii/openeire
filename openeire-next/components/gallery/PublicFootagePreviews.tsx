import Link from "next/link";
import {
  GALLERY_ACCESS_PATH,
  getPublicFootagePreviews,
} from "@/lib/gallery/publicFootagePreviews";

export function PublicFootagePreviews() {
  const previews = getPublicFootagePreviews();

  return (
    <section
      id="public-previews"
      aria-labelledby="public-previews-heading"
      className="mx-auto max-w-7xl scroll-mt-32 px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="rounded-2xl border border-white/15 bg-white/5 p-6 sm:p-8">
        <h2
          id="public-previews-heading"
          className="font-serif text-2xl font-bold text-white sm:text-3xl"
        >
          Public footage previews
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
          {previews.length > 0
            ? "Watch short, silent excerpts without signing in. The full footage library still requires an account and an access code."
            : "No public clips are available here yet. Tell us what you’re looking for, or request access to the full footage library."}
        </p>

        {previews.length > 0 ? (
          <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {previews.map((preview) => (
              <li key={preview.slug} className="min-w-0">
                <h3 id={`preview-title-${preview.slug}`} className="font-semibold">
                  {preview.title}
                </h3>
                <p id={`preview-description-${preview.slug}`} className="mt-1 text-sm text-white/75">
                  {preview.description}
                </p>
                {/* Public preview derivatives have no audio track. */}
                <video
                  controls
                  playsInline
                  preload="none"
                  className="mt-3 aspect-video w-full rounded-lg bg-black"
                  poster={preview.posterPath}
                  aria-labelledby={`preview-title-${preview.slug}`}
                  aria-describedby={`preview-description-${preview.slug}`}
                >
                  <source src={preview.videoPath} type="video/mp4" />
                  Your browser cannot play this preview.
                </video>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
          <Link href={GALLERY_ACCESS_PATH} className="font-semibold text-accent underline underline-offset-4">
            Request full gallery access
          </Link>
          <Link href="/contact" className="font-semibold text-accent underline underline-offset-4">
            Ask about a footage brief
          </Link>
        </div>
      </div>
    </section>
  );
}
