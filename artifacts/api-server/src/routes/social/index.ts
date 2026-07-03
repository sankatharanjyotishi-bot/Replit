// ─── routes/social/index.ts ───────────────────────────────────────────────────
// Social media automation routes:
//   GET  /api/social/preview        → returns today's poster as PNG
//   POST /api/social/publish        → triggers immediate FB + IG publish (auth required)
//   GET  /api/social/poster/:token  → serves the cached poster PNG for Instagram's media-create

import { Router, type IRouter, type Request, type Response } from "express";
import { readFile, writeFile, unlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildDailyContent } from "../../social/contentBuilder.js";
import { renderPoster } from "../../social/posterRenderer.js";
import { postToFacebook, postToInstagram, metaConfigured } from "../../social/metaPublisher.js";
import { requireAuth } from "../../middleware/auth.js";
import { logger } from "../../lib/logger.js";

const router: IRouter = Router();

// ── Shared poster cache (regenerated once per day) ────────────────────────────
let posterCache: { date: string; buffer: Buffer; token: string } | null = null;

function todayIST(): string {
  return new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function getPosterToken(): string {
  // Simple daily token — changes each day, not a security feature, just avoids stale URLs
  return Buffer.from(todayIST()).toString("base64url");
}

async function getOrBuildPoster(): Promise<{ buffer: Buffer; token: string }> {
  const today = todayIST();
  if (posterCache?.date === today) return posterCache;

  const content = buildDailyContent();
  const buffer  = renderPoster(content);
  const token   = getPosterToken();
  posterCache   = { date: today, buffer, token };

  // Write to tmp so Instagram can fetch it via the public poster route
  const tmpPath = join(tmpdir(), `sankatharan-poster-${today}.png`);
  await writeFile(tmpPath, buffer);

  return posterCache;
}

// ── GET /api/social/preview ───────────────────────────────────────────────────
// Returns the PNG poster for today (no auth — for easy testing in browser)
router.get("/preview", async (_req: Request, res: Response) => {
  try {
    const { buffer } = await getOrBuildPoster();
    res.set({ "Content-Type": "image/png", "Cache-Control": "max-age=3600" });
    res.send(buffer);
  } catch (err) {
    logger.error({ err }, "Social poster preview failed");
    res.status(500).json({ error: "Failed to generate poster" });
  }
});

// ── GET /api/social/poster/:token ─────────────────────────────────────────────
// Public endpoint used by Instagram's media-create API to fetch the image.
// The token is the base64url of today's IST date — changes daily.
router.get("/poster/:token", async (req: Request, res: Response) => {
  try {
    const today = todayIST();
    const expectedToken = getPosterToken();
    if (req.params["token"] !== expectedToken) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    // Try in-memory cache first
    if (posterCache?.date === today) {
      res.set({ "Content-Type": "image/png", "Cache-Control": "max-age=86400" });
      res.send(posterCache.buffer);
      return;
    }

    // Fall back to tmp file
    const tmpPath = join(tmpdir(), `sankatharan-poster-${today}.png`);
    try {
      const buf = await readFile(tmpPath);
      res.set({ "Content-Type": "image/png", "Cache-Control": "max-age=86400" });
      res.send(buf);
    } catch {
      // Not in cache — regenerate
      const { buffer } = await getOrBuildPoster();
      res.set({ "Content-Type": "image/png", "Cache-Control": "max-age=86400" });
      res.send(buffer);
    }
  } catch (err) {
    logger.error({ err }, "Social poster serve failed");
    res.status(500).json({ error: "Failed to serve poster" });
  }
});

// ── POST /api/social/publish ──────────────────────────────────────────────────
// Manually triggers FB + IG publish. Protected by JWT auth.
router.post("/publish", requireAuth, async (_req: Request, res: Response) => {
  if (!metaConfigured()) {
    res.status(503).json({
      error: "Meta API not configured. Set META_PAGE_ACCESS_TOKEN, META_PAGE_ID, META_IG_USER_ID, SOCIAL_BASE_URL.",
    });
    return;
  }

  try {
    const content = buildDailyContent();
    const { buffer, token } = await getOrBuildPoster();
    const baseUrl = process.env["SOCIAL_BASE_URL"]!.replace(/\/$/, "");
    const imageUrl = `${baseUrl}/api/social/poster/${token}`;

    const [fbId, igId] = await Promise.allSettled([
      postToFacebook(buffer, content.caption),
      postToInstagram(imageUrl, content.caption),
    ]);

    const result = {
      facebook: fbId.status === "fulfilled" ? { success: true, id: fbId.value } : { success: false, error: String((fbId as PromiseRejectedResult).reason) },
      instagram: igId.status === "fulfilled" ? { success: true, id: igId.value } : { success: false, error: String((igId as PromiseRejectedResult).reason) },
    };

    logger.info(result, "Social publish triggered manually");
    res.json(result);
  } catch (err) {
    logger.error({ err }, "Social publish failed");
    res.status(500).json({ error: String(err) });
  }
});

// ── GET /api/social/status ────────────────────────────────────────────────────
// Returns configuration status (no sensitive values)
router.get("/status", (_req: Request, res: Response) => {
  res.json({
    configured: metaConfigured(),
    missingVars: [
      "META_PAGE_ACCESS_TOKEN", "META_PAGE_ID", "META_IG_USER_ID", "SOCIAL_BASE_URL",
    ].filter(k => !process.env[k]),
    nextPostIST: "07:00 AM daily",
  });
});

// ── Cleanup old tmp files (called after publish) ──────────────────────────────
export async function cleanupOldPosters() {
  const yesterday = new Date(Date.now() - 86400000 + 5.5 * 60 * 60 * 1000)
    .toISOString().slice(0, 10);
  try {
    await unlink(join(tmpdir(), `sankatharan-poster-${yesterday}.png`));
  } catch {
    // not present — fine
  }
}

export default router;
