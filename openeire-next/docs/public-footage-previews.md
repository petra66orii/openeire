# Public footage previews

The public footage page (`/footage#public-previews`) and private gallery gate link to each other. The full-catalogue access code, login, and entitlement are unchanged. The first three teasers (Fanore Beach, Lake Pukaki and Glendhu Bay) are eight-second, silent 720p copies made from the existing watermarked proxies, not from the licensed originals. Only authorised promotional copies should be added.

To add a preview in a review branch:

1. Select an excerpt cleared for anonymous public display. Export a separate short, silent, downscaled promotional MP4 (ideally watermarked) and, optionally, a matching cleared JPG or WebP poster. Do not copy the full clip, private asset data, signed URLs, or a customer video without clearance.
2. Add only those promotional derivatives under `openeire-next/public/previews/footage/`, with lowercase, dash-separated filenames. This directory is public by design; omitting an entry from the manifest does not make a committed file private.
3. Add a title, descriptive text of the visuals, unique slug, and the same-origin `/previews/footage/...` paths to `openeire-next/lib/gallery/publicFootagePreviews.ts` (paths must match case exactly). Verify mobile and desktop click-to-play signed out, watermarks and safe resolution, and that requesting the full gallery still opens the existing private gate.
