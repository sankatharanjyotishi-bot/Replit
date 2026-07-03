// ─── metaPublisher.ts ────────────────────────────────────────────────────────
// Posts image + caption to Facebook Page and Instagram Business Account
// via the Meta Graph API v21.0.
//
// Required env vars:
//   META_PAGE_ACCESS_TOKEN — long-lived Page Access Token from Meta for Developers
//   META_PAGE_ID           — numeric Facebook Page ID
//   META_IG_USER_ID        — numeric Instagram Business User ID linked to the Page
//
// Optional env var:
//   SOCIAL_BASE_URL        — public HTTPS base URL for poster image hosting.
//                            Falls back to first domain in REPLIT_DOMAINS, then
//                            https://www.sankatharan.in.

import { logger } from "../lib/logger.js";

const GRAPH = "https://graph.facebook.com/v21.0";

function cfg(key: string): string | undefined {
  return process.env[key];
}

export function metaConfigured(): boolean {
  return !!(cfg("META_PAGE_ACCESS_TOKEN") && cfg("META_PAGE_ID") && cfg("META_IG_USER_ID"));
}

/** Derive a public-facing base URL for poster image hosting. */
export function getSocialBaseUrl(): string {
  const explicit = cfg("SOCIAL_BASE_URL");
  if (explicit) return explicit.replace(/\/$/, "");
  const domains = cfg("REPLIT_DOMAINS");
  if (domains) return `https://${domains.split(",")[0].trim()}`;
  return "https://www.sankatharan.in";
}

// ── Facebook ──────────────────────────────────────────────────────────────────
// Uploads image buffer and posts to the Page feed as a photo post.
export async function postToFacebook(imageBuffer: Buffer, caption: string): Promise<string> {
  const token  = cfg("META_PAGE_ACCESS_TOKEN")!;
  const pageId = cfg("META_PAGE_ID")!;

  // Build multipart form
  const formData = new FormData();
  const blob = new Blob([new Uint8Array(imageBuffer)], { type: "image/png" });
  formData.append("source", blob, "poster.png");
  formData.append("message", caption);
  formData.append("access_token", token);

  const res = await fetch(`${GRAPH}/${pageId}/photos`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Facebook post failed: ${res.status} ${err}`);
  }

  const json = await res.json() as { id?: string; post_id?: string };
  const postId = json.post_id ?? json.id ?? "unknown";
  logger.info({ postId }, "Facebook photo posted");
  return postId;
}

// ── Instagram ─────────────────────────────────────────────────────────────────
// Two-step IG flow: create media container → publish.
// Instagram requires a publicly accessible image URL (cannot accept raw buffers).
export async function postToInstagram(imageUrl: string, caption: string): Promise<string> {
  const token    = cfg("META_PAGE_ACCESS_TOKEN")!;
  const igUserId = cfg("META_IG_USER_ID")!;

  // Step 1: Create media container
  const createParams = new URLSearchParams({
    image_url: imageUrl,
    caption,
    access_token: token,
  });
  const createRes = await fetch(`${GRAPH}/${igUserId}/media`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: createParams.toString(),
  });
  if (!createRes.ok) {
    const err = await createRes.text();
    throw new Error(`Instagram media create failed: ${createRes.status} ${err}`);
  }
  const { id: creationId } = await createRes.json() as { id: string };
  logger.info({ creationId }, "Instagram media container created");

  // Step 2: Poll until container is FINISHED (usually immediate, but can take up to 60 s)
  for (let attempt = 0; attempt < 12; attempt++) {
    await new Promise(r => setTimeout(r, 5000));
    const statusRes = await fetch(
      `${GRAPH}/${creationId}?fields=status_code&access_token=${token}`
    );
    const status = await statusRes.json() as { status_code?: string };
    if (status.status_code === "FINISHED") break;
    if (status.status_code === "ERROR") throw new Error("Instagram media processing failed");
  }

  // Step 3: Publish
  const publishParams = new URLSearchParams({ creation_id: creationId, access_token: token });
  const publishRes = await fetch(`${GRAPH}/${igUserId}/media_publish`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: publishParams.toString(),
  });
  if (!publishRes.ok) {
    const err = await publishRes.text();
    throw new Error(`Instagram publish failed: ${publishRes.status} ${err}`);
  }
  const { id: mediaId } = await publishRes.json() as { id: string };
  logger.info({ mediaId }, "Instagram post published");
  return mediaId;
}
