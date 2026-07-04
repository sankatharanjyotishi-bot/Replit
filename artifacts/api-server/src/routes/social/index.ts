// ─── routes/social/index.ts ───────────────────────────────────────────────────
// Social media automation routes:
//   GET  /api/social/preview          → returns today's poster as PNG (no auth, for testing)
//   POST /api/social/publish          → triggers FB + IG + X publish (auth required)
//                                       add ?dryRun=true to preview without actually posting
//   GET  /api/social/poster/:token    → serves the cached poster PNG for Instagram's media-create
//   GET  /api/social/status           → shows which platforms are configured
//   GET  /api/social/logs             → returns today's post log (pass ?date=YYYY-MM-DD for older)

import { Router, type IRouter, type Request, type Response } from "express";
import { readFile, writeFile, unlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildDailyContent } from "../../social/contentBuilder.js";
import { renderPoster } from "../../social/posterRenderer.js";
import { renderContentPoster } from "../../social/posterTemplates.js";
import { fetchContent } from "../../social/fetchContent.js";
import { generateCaption } from "../../social/captionGenerator.js";
import { postToFacebook, postToInstagram, metaConfigured, getSocialBaseUrl } from "../../social/metaPublisher.js";
import { postToX, xConfigured } from "../../social/xPublisher.js";
import { appendLog, readLog, type PostResult } from "../../social/postLogger.js";
import { SLOTS, type ContentType } from "../../social/scheduleConfig.js";
import { requireAuth } from "../../middleware/auth.js";
import { logger } from "../../lib/logger.js";

const router: IRouter = Router();

// ── Shared poster cache (regenerated once per day) ────────────────────────────
let posterCache: { date: string; buffer: Buffer; token: string } | null = null;

function todayIST(): string {
  return new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function getPosterToken(): string {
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
// Open this URL in your browser to see exactly what today's poster looks like.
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
router.get("/poster/:token", async (req: Request, res: Response) => {
  try {
    const today = todayIST();
    const expectedToken = getPosterToken();
    if (req.params["token"] !== expectedToken) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    if (posterCache?.date === today) {
      res.set({ "Content-Type": "image/png", "Cache-Control": "max-age=86400" });
      res.send(posterCache.buffer);
      return;
    }

    const tmpPath = join(tmpdir(), `sankatharan-poster-${today}.png`);
    try {
      const buf = await readFile(tmpPath);
      res.set({ "Content-Type": "image/png", "Cache-Control": "max-age=86400" });
      res.send(buf);
    } catch {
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
// Manually triggers FB + IG + X publish. Protected by JWT auth.
//
// Add ?dryRun=true to generate the poster and caption without posting —
// useful for reviewing before you go live. The poster is still saved so you
// can preview it at GET /api/social/preview.
router.post("/publish", requireAuth, async (req: Request, res: Response) => {
  const isDryRun = req.query["dryRun"] === "true";

  try {
    const content        = buildDailyContent();
    const { buffer, token } = await getOrBuildPoster();
    const imageUrl       = `${getSocialBaseUrl()}/api/social/poster/${token}`;
    const timestamp      = new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString();
    const logEntries: PostResult[] = [];

    // ── DRY RUN ─────────────────────────────────────────────────────────────
    // When dryRun=true we skip all real API calls and just return what WOULD
    // be posted. The poster image is still generated — check it at /preview.
    if (isDryRun) {
      const dryEntry: PostResult = {
        timestamp,
        contentType: "panchang",
        platform: "dry-run",
        success: true,
        caption: content.caption,
      };
      await appendLog([dryEntry]);
      logger.info({ captionLength: content.caption.length, imageUrl }, "🧪 Dry run complete");
      res.json({
        dryRun: true,
        message: "Dry run — no posts were made. Review the data below and call without ?dryRun=true to go live.",
        caption: content.caption,
        captionLength: content.caption.length,
        posterUrl: `${getSocialBaseUrl()}/api/social/preview`,
        xConfigured: xConfigured(),
        metaConfigured: metaConfigured(),
        content: {
          date: content.dateHindi,
          tithi: `${content.paksha} ${content.tithi}`,
          nakshatra: content.nakshatra,
          luckyNumber: content.luckyNumber,
          luckyColor: content.luckyColor,
          rashifal: content.rashifalHeadline,
        },
      });
      return;
    }

    // ── LIVE POSTING ─────────────────────────────────────────────────────────
    const results: Record<string, { success: boolean; id?: string; error?: string }> = {};

    // Facebook + Instagram (only if Meta secrets are configured)
    if (metaConfigured()) {
      const [fb, ig] = await Promise.allSettled([
        postToFacebook(buffer, content.caption),
        postToInstagram(imageUrl, content.caption),
      ]);

      results["facebook"] = fb.status === "fulfilled"
        ? { success: true, id: fb.value }
        : { success: false, error: String((fb as PromiseRejectedResult).reason) };

      results["instagram"] = ig.status === "fulfilled"
        ? { success: true, id: ig.value }
        : { success: false, error: String((ig as PromiseRejectedResult).reason) };

      logEntries.push(
        { timestamp, contentType: "panchang", platform: "facebook",  ...results["facebook"]! },
        { timestamp, contentType: "panchang", platform: "instagram", ...results["instagram"]! },
      );
    } else {
      results["facebook"] = results["instagram"] = {
        success: false,
        error: "Meta not configured — set META_PAGE_ACCESS_TOKEN, META_PAGE_ID, META_IG_USER_ID",
      };
    }

    // X (Twitter) — only if X secrets are configured
    if (xConfigured()) {
      const xCaption = content.caption.split("\n").slice(0, 6).join("\n").slice(0, 270) +
        "\n🌐 sankatharan.in";
      const xResult = await postToX(buffer, xCaption, "panchang");
      results["x"] = { success: xResult.success, id: xResult.id, error: xResult.error };
      logEntries.push({ timestamp, contentType: "panchang", platform: "x", ...results["x"]! });
    } else {
      results["x"] = {
        success: false,
        error: "X not configured — set X_API_KEY, X_API_SECRET, X_ACCESS_TOKEN, X_ACCESS_TOKEN_SECRET",
      };
    }

    // Write results to today's log file
    if (logEntries.length > 0) await appendLog(logEntries);

    logger.info(results, "Social publish triggered manually");
    res.json(results);
  } catch (err) {
    logger.error({ err }, "Social publish failed");
    res.status(500).json({ error: String(err) });
  }
});

// ── GET /api/social/status ────────────────────────────────────────────────────
// Quick check: which platforms are ready, which secrets are missing.
router.get("/status", (_req: Request, res: Response) => {
  res.json({
    platforms: {
      facebook:  { configured: metaConfigured() },
      instagram: { configured: metaConfigured() },
      x:         { configured: xConfigured() },
    },
    missingSecrets: {
      meta: ["META_PAGE_ACCESS_TOKEN", "META_PAGE_ID", "META_IG_USER_ID"].filter(k => !process.env[k]),
      x:    ["X_API_KEY", "X_API_SECRET", "X_ACCESS_TOKEN", "X_ACCESS_TOKEN_SECRET"].filter(k => !process.env[k]),
    },
    posterPreviewUrl: `${getSocialBaseUrl()}/api/social/preview`,
    nextPostIST: "07:00 AM daily",
  });
});

// ── GET /api/social/logs ──────────────────────────────────────────────────────
// Returns the JSON log for today (or a specific date via ?date=YYYY-MM-DD).
// Example: GET /api/social/logs?date=2026-07-03
router.get("/logs", async (req: Request, res: Response) => {
  const date = typeof req.query["date"] === "string" ? req.query["date"] : undefined;
  const entries = await readLog(date);
  res.json({ date: date ?? todayIST(), entries, count: entries.length });
});

// ── GET /api/social/preview/:type ─────────────────────────────────────────────
// Open in browser to see any poster type. No auth required — for testing only.
// Types: panchang | rashifal | lucky | kundli | prediction
router.get("/preview/:type", async (req: Request, res: Response) => {
  const type = req.params["type"] as ContentType;
  const validTypes: ContentType[] = ["panchang", "rashifal", "lucky", "kundli", "prediction"];
  if (!validTypes.includes(type)) {
    res.status(400).json({ error: `Unknown type. Use one of: ${validTypes.join(", ")}` });
    return;
  }
  try {
    const data = await fetchContent(type);
    if (!data) { res.status(503).json({ error: "Content fetch returned null" }); return; }
    const buffer = renderContentPoster(data);
    res.set({ "Content-Type": "image/png", "Cache-Control": "no-store" });
    res.send(buffer);
  } catch (err) {
    logger.error({ err, type }, "Preview render failed");
    res.status(500).json({ error: String(err) });
  }
});

// ── POST /api/social/run-now ──────────────────────────────────────────────────
// Secured endpoint called by cron-job.org (or manually) to trigger one slot.
// Auth: ?secret=<CRON_SECRET> query param (set CRON_SECRET in Replit Secrets).
// Params:
//   slot=panchang|rashifal|lucky|kundli|prediction  (required)
//   dryRun=true                                      (optional — no X API call)
//
// cron-job.org setup (5 jobs, one per slot):
//   URL: https://your-app.replit.app/api/social/run-now?slot=panchang&secret=YOUR_SECRET
//   Times (IST = UTC+5:30):
//     panchang   → 01:30 UTC  (07:00 IST)
//     rashifal   → 03:30 UTC  (09:00 IST)
//     lucky      → 05:30 UTC  (11:00 IST)
//     kundli     → 07:30 UTC  (13:00 IST)
//     prediction → 09:30 UTC  (15:00 IST)
router.post("/run-now", async (req: Request, res: Response) => {
  // ── Auth: check CRON_SECRET ────────────────────────────────────────────────
  const cronSecret = process.env["CRON_SECRET"];
  if (!cronSecret) {
    res.status(503).json({ error: "CRON_SECRET not set — add it to Replit Secrets" });
    return;
  }
  if (req.query["secret"] !== cronSecret) {
    res.status(401).json({ error: "Invalid secret" });
    return;
  }

  const slot     = req.query["slot"] as ContentType | undefined;
  const isDryRun = req.query["dryRun"] === "true";
  const validTypes: ContentType[] = ["panchang", "rashifal", "lucky", "kundli", "prediction"];

  if (!slot || !validTypes.includes(slot)) {
    res.status(400).json({ error: `slot param required. Use one of: ${validTypes.join(", ")}` });
    return;
  }

  const slotLabel = SLOTS.find(s => s.contentType === slot)?.label ?? slot;
  const timestamp = new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString();

  try {
    // Step 1: fetch content
    const data = await fetchContent(slot);
    if (!data) {
      await appendLog([{ timestamp, contentType: slot, platform: "x", success: false, error: "Content fetch returned null" }]);
      res.status(503).json({ error: "Content unavailable — slot skipped, check logs" });
      return;
    }

    // Step 2: render poster + generate caption
    const buffer  = renderContentPoster(data);
    const caption = generateCaption(data);

    // Step 3: dry run — return preview data without calling X API
    if (isDryRun) {
      await appendLog([{ timestamp, contentType: slot, platform: "dry-run", success: true, caption }]);
      logger.info({ slot, captionLength: caption.length }, "🧪 Dry run complete");
      res.json({
        dryRun: true,
        slot,
        label: slotLabel,
        caption,
        captionLength: caption.length,
        posterPreviewUrl: `${getSocialBaseUrl()}/api/social/preview/${slot}`,
        message: "Dry run — nothing posted. Remove ?dryRun=true to go live.",
      });
      return;
    }

    // Step 4: post to X (with retry built into postToX)
    if (!xConfigured()) {
      res.status(503).json({ error: "X not configured — set X_API_KEY, X_API_SECRET, X_ACCESS_TOKEN, X_ACCESS_TOKEN_SECRET" });
      return;
    }

    const result = await postToX(buffer, caption, slot);
    await appendLog([{ timestamp, contentType: slot, platform: "x", ...result }]);
    logger.info({ slot, ...result }, `📱 ${slotLabel} post complete`);
    res.json({ slot, label: slotLabel, ...result });

  } catch (err) {
    logger.error({ err, slot }, "run-now failed");
    res.status(500).json({ error: String(err) });
  }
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
