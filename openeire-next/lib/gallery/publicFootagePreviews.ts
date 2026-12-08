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
export const PUBLIC_FOOTAGE_PREVIEWS: readonly PublicFootagePreview[] = [];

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
