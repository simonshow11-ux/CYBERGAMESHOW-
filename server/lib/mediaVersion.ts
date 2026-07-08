import fs from 'fs'

/**
 * Append a cache-buster query string `?v=<mtime>` to a media URL.
 *
 * Mutable question media (confirm.mp4, verify_video.mp4, voice.mp3, …) is
 * re-uploaded under the SAME path via Quiz Manager. Without a buster the URL
 * stays identical, so browsers + Cloudflare keep serving the previous file
 * for the entire `Cache-Control: max-age, immutable` window (30 days). This
 * helper derives the version from the file's mtime, so a fresh upload yields
 * a new URL and an automatic cache miss across the whole stack.
 *
 * Returns `urlPath` unchanged if the file cannot be stat'd (caller already
 * checked existence in 99% of cases; this is just a defensive fallback).
 */
export function withMediaVersion(absFilePath: string, urlPath: string): string {
  try {
    const stat = fs.statSync(absFilePath)
    return `${urlPath}?v=${Math.floor(stat.mtimeMs).toString(36)}`
  } catch {
    return urlPath
  }
}
