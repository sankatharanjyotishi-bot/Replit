// ─── xPublisher.ts ───────────────────────────────────────────────────────────
// Posts a branded poster + Hindi caption to X (Twitter) via the X API v2.
//
// Required Replit Secrets:
//   X_API_KEY             — OAuth 1.0a Consumer Key
//   X_API_SECRET          — OAuth 1.0a Consumer Secret
//   X_ACCESS_TOKEN        — Access Token for your @sankatharan account
//   X_ACCESS_TOKEN_SECRET — Access Token Secret
//
// Cost policy (X charges per API call):
//   - Each successful post costs ~$0.015 (media upload + tweet).
//   - On failure, we retry ONCE after 30 seconds, then give up.
//   - We never loop indefinitely to avoid runaway charges.
//   - estimatedCost is logged in the return value for the daily summary.

import { TwitterApi } from "twitter-api-v2";
import { logger } from "../lib/logger.js";
import { X_COST_PER_POST_USD } from "./scheduleConfig.js";
import type { ContentType } from "./scheduleConfig.js";

const RETRY_DELAY_MS = 30_000; // 30 seconds — then give up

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
    appKey:       process.env["X_API_KEY"]!,
    appSecret:    process.env["X_API_SECRET"]!,
    accessToken:  process.env["X_ACCESS_TOKEN"]!,
    accessSecret: process.env["X_ACCESS_TOKEN_SECRET"]!,
  });
}

/** Result shape returned by postToX — logged to YYYY-MM-DD.json */
export interface XPostResult {
  success: boolean;
  id?: string;           // tweet ID on success
  error?: string;        // error message on failure
  estimatedCost: number; // USD — $0.015 on success, $0 on failure
  attempts: number;      // 1 or 2
}

/**
 * Upload a PNG buffer to X and post a tweet with that image + caption.
 * Retries once after 30 seconds on failure, then gives up.
 * Always returns an XPostResult — never throws.
 */
export async function postToX(
  imageBuffer: Buffer,
  caption: string,
  contentType: ContentType,
): Promise<XPostResult> {
  // Trim caption to 280 chars (X hard limit)
  const text = caption.length > 280 ? caption.slice(0, 277) + "…" : caption;

  async function attempt(): Promise<string> {
    const client = getClient();
    logger.info({ contentType, sizeKb: Math.round(imageBuffer.length / 1024) }, "Uploading image to X…");
    const mediaId = await client.v1.uploadMedia(imageBuffer, { mimeType: "image/png" });
    logger.info({ contentType, mediaId }, "X media upload complete");
    const tweet = await client.v2.tweet({ text, media: { media_ids: [mediaId] } });
    return tweet.data.id;
  }

  // ── First attempt ─────────────────────────────────────────────────────────
  try {
    const tweetId = await attempt();
    logger.info({ contentType, tweetId, cost: X_COST_PER_POST_USD }, "✅ X tweet posted");
    return { success: true, id: tweetId, estimatedCost: X_COST_PER_POST_USD, attempts: 1 };
  } catch (firstErr) {
    logger.warn({ contentType, err: firstErr }, "X post failed on first attempt — retrying in 30s");
  }

  // ── One retry after 30 seconds ────────────────────────────────────────────
  await new Promise(r => setTimeout(r, RETRY_DELAY_MS));
  try {
    const tweetId = await attempt();
    logger.info({ contentType, tweetId, cost: X_COST_PER_POST_USD }, "✅ X tweet posted (retry)");
    return { success: true, id: tweetId, estimatedCost: X_COST_PER_POST_USD, attempts: 2 };
  } catch (retryErr) {
    const error = String(retryErr);
    logger.error({ contentType, err: retryErr }, "❌ X post failed after retry — giving up");
    return { success: false, error, estimatedCost: 0, attempts: 2 };
  }
}
