export const GALLERY_ACCESS_PATH = "/gallery-gate?next=/gallery/digital";
export const FOOTAGE_PREVIEWS_PATH = "/footage#public-previews";

export type PublicFootagePreview = {
  slug: string;
  title: string;
  description: string;
  videoPath: string;
  posterPath?: string;
};

// Public, rights-cleared promotional derivatives only. Never copy data, signed
// URLs, or originals from the private catalogue into this list.
export const PUBLIC_FOOTAGE_PREVIEWS: readonly PublicFootagePreview[] = [
  {
    slug: "fanore-beach",
    title: "Fanore Beach, County Clare",
    description: "Atlantic waves break against the rocky Clare shore in a straight-down aerial view.",
    videoPath: "/previews/footage/fanore-beach.mp4",
    posterPath: "/previews/footage/fanore-beach.jpg",
  },
  {
    slug: "lake-pukaki",
    title: "Lake Pukaki, New Zealand",
    description: "Turquoise water stretches toward Aoraki / Mount Cook and the Southern Alps.",
    videoPath: "/previews/footage/lake-pukaki.mp4",
    posterPath: "/previews/footage/lake-pukaki.jpg",
  },
  {
    slug: "glendhu-bay",
    title: "Glendhu Bay, New Zealand",
    description: "A sweep over the lakeshore, road and campsite below the mountains near Wānaka.",
    videoPath: "/previews/footage/glendhu-bay.mp4",
    posterPath: "/previews/footage/glendhu-bay.jpg",
  },
];

const previewVideoPath = /^\/previews\/footage\/[a-z0-9][a-z0-9-]*\.mp4$/;
const previewPosterPath = /^\/previews\/footage\/[a-z0-9][a-z0-9-]*\.(?:jpg|webp)$/;

export function getPublicFootagePreviews(
  previews: readonly PublicFootagePreview[] = PUBLIC_FOOTAGE_PREVIEWS,
): PublicFootagePreview[] {
  return previews.filter(
    (preview) =>
      previewVideoPath.test(preview.videoPath) &&
      (!preview.posterPath || previewPosterPath.test(preview.posterPath)),
  );
}
