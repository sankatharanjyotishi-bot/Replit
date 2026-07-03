// ─── xPublisher.ts ───────────────────────────────────────────────────────────
// Posts a branded poster + Hindi caption to X (Twitter) via the X API v2.
//
// Required Replit Secrets:
//   X_API_KEY            — OAuth 1.0a Consumer Key (from developer.twitter.com)
//   X_API_SECRET         — OAuth 1.0a Consumer Secret
//   X_ACCESS_TOKEN       — Access Token for your @sankatharan account
//   X_ACCESS_TOKEN_SECRET — Access Token Secret
//
// Why OAuth 1.0a (not OAuth 2.0)?
//   Media upload (v1.1 endpoint) still requires OAuth 1.0a. OAuth 2.0 only
//   works for tweet text, not image uploads. So we use 1.0a for both.

import { TwitterApi } from "twitter-api-v2";
import { logger } from "../lib/logger.js";

/** Returns true only if all 4 required X secrets are set. */
export function xConfigured(): boolean {
  return !!(
    process.env["X_API_KEY"] &&
    process.env["X_API_SECRET"] &&
    process.env["X_ACCESS_TOKEN"] &&
    process.env["X_ACCESS_TOKEN_SECRET"]
  );
}

/** Build the authenticated Twitter client from env secrets. */
function getClient(): TwitterApi {
  return new TwitterApi({
    appKey:            process.env["X_API_KEY"]!,
    appSecret:         process.env["X_API_SECRET"]!,
    accessToken:       process.env["X_ACCESS_TOKEN"]!,
    accessSecret:      process.env["X_ACCESS_TOKEN_SECRET"]!,
  });
}

/**
 * Upload a PNG buffer to X and post a tweet with that image + caption.
 * Returns the tweet ID on success, throws on failure.
 *
 * X limits:
 *   - Tweet text ≤ 280 characters
 *   - Image size ≤ 5 MB (PNG/JPEG)
 *   - Max 4 images per tweet (we always use 1)
 */
export async function postToX(imageBuffer: Buffer, caption: string): Promise<string> {
  const client = getClient();

  // Trim caption to 280 chars if it somehow exceeds the limit
  const text = caption.length > 280 ? caption.slice(0, 277) + "…" : caption;

  // Step 1: Upload image via v1.1 media/upload endpoint
  // twitter-api-v2 handles chunked upload automatically for large files
  logger.info({ sizeKb: Math.round(imageBuffer.length / 1024) }, "Uploading image to X…");
  const mediaId = await client.v1.uploadMedia(imageBuffer, { mimeType: "image/png" });
  logger.info({ mediaId }, "X media upload complete");

  // Step 2: Post tweet with the uploaded media
  const tweet = await client.v2.tweet({ text, media: { media_ids: [mediaId] } });
  const tweetId = tweet.data.id;

  logger.info({ tweetId }, "✅ X tweet posted");
  return tweetId;
}
