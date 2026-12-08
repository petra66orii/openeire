import { existsSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { expect, it } from "vitest";
import { getPublicFootagePreviews } from "@/lib/gallery/publicFootagePreviews";

it("ships the three approved watermarked derivatives as small public files", () => {
  const previews = getPublicFootagePreviews();
  expect(previews.map(({ slug }) => slug)).toEqual([
    "fanore-beach", "lake-pukaki", "glendhu-bay",
  ]);
  for (const { videoPath, posterPath } of previews) {
    expect(videoPath).toMatch(/^\/previews\/footage\/[a-z-]+\.mp4$/);
    expect(statSync(resolve("public", "." + videoPath)).size).toBeLessThan(2_000_000);
    expect(posterPath).toMatch(/^\/previews\/footage\/[a-z-]+\.jpg$/);
    expect(existsSync(resolve("public", "." + posterPath))).toBe(true);
  }
});
