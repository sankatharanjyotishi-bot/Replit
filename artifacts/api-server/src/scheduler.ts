import cron from "node-cron";
import webpush from "web-push";
import { db, pushSubscriptions } from "@workspace/db";
import { eq } from "drizzle-orm";
import { logger } from "./lib/logger.js";
import { buildDailyContent } from "./social/contentBuilder.js";
import { renderPoster } from "./social/posterRenderer.js";
import { postToFacebook, postToInstagram, metaConfigured, getSocialBaseUrl } from "./social/metaPublisher.js";
import { appendLog, readLog, type PostResult } from "./social/postLogger.js";
import { cleanupOldPosters } from "./routes/social/index.js";
import { X_COST_PER_POST_USD, SLOTS, type ContentType } from "./social/scheduleConfig.js";
import { fetchContent } from "./social/fetchContent.js";
import { renderContentPoster } from "./social/posterTemplates.js";
import { generateCaption } from "./social/captionGenerator.js";
import { postToX, xConfigured } from "./social/xPublisher.js";

// ── VAPID ─────────────────────────────────────────────────────────────────────
export function initWebPush() {
  const pub = process.env["VAPID_PUBLIC_KEY"];
  const priv = process.env["VAPID_PRIVATE_KEY"];
  if (!pub || !priv) {
    logger.warn("VAPID keys not set — push notifications disabled");
    return false;
  }
  webpush.setVapidDetails("mailto:info@sankatharan.in", pub, priv);
  return true;
}

// ── Rahukaal times by weekday (IST, Delhi averaged) ──────────────────────────
const RAHUKAAL = [
  "4:30 PM – 6:00 PM",    // 0 Sunday
  "7:30 AM – 9:00 AM",    // 1 Monday
  "3:00 PM – 4:30 PM",    // 2 Tuesday
  "12:00 PM – 1:30 PM",   // 3 Wednesday
  "1:30 PM – 3:00 PM",    // 4 Thursday
  "10:30 AM – 12:00 PM",  // 5 Friday
  "9:00 AM – 10:30 AM",   // 6 Saturday
];

// ── 2026 festival dates ───────────────────────────────────────────────────────
const FESTIVALS: Record<string, { title: string; body: string; url: string }> = {
  "2026-01-14": { title: "🪔 मकर संक्रांति!", body: "आज दान-पुण्य का शुभ दिन — मुहूर्त देखें", url: "/panchang" },
  "2026-02-03": { title: "🌸 वसंत पंचमी", body: "माँ सरस्वती की पूजा विधि देखें 🙏", url: "/puja-akashvani" },
  "2026-02-26": { title: "🙏 महाशिवरात्रि", body: "आज रात शिव पूजा — विधि और मंत्र जानें", url: "/shiv-puja-vidhi" },
  "2026-03-14": { title: "🌈 होली की शुभकामनाएं!", body: "रंग, मस्ती और आनंद — AI पंडित जी का आशीर्वाद 🙏", url: "/" },
  "2026-04-06": { title: "🌺 राम नवमी", body: "श्री राम की जय! आज की पूजा विधि जानें", url: "/puja-akashvani" },
  "2026-04-29": { title: "✨ अक्षय तृतीया", body: "आज का हर कार्य शुभ और अक्षय है!", url: "/panchang" },
  "2026-05-12": { title: "🌕 बुद्ध पूर्णिमा", body: "पूर्णिमा की शुभकामनाएं — आज का मुहूर्त देखें", url: "/panchang" },
  "2026-07-10": { title: "🙏 गुरु पूर्णिमा", body: "अपने गुरु को नमन — AI पंडित जी का आशीर्वाद", url: "/" },
  "2026-08-09": { title: "🎀 रक्षाबंधन!", body: "भाई-बहन के प्रेम का पावन त्योहार 🙏", url: "/" },
  "2026-08-16": { title: "🎉 जन्माष्टमी!", body: "श्री कृष्ण की जय — पूजा विधि देखें", url: "/puja-akashvani" },
  "2026-08-25": { title: "🐘 गणेश चतुर्थी!", body: "गणपति बप्पा मोरया — पूजा विधि जानें 🙏", url: "/ganesh-puja-vidhi" },
  "2026-10-02": { title: "🕊️ नवरात्रि आरंभ", body: "माँ दुर्गा की पूजा शुरू करें — विधि देखें", url: "/puja-akashvani" },
  "2026-10-12": { title: "✅ दशहरा", body: "बुराई पर अच्छाई की जीत — शुभकामनाएं 🙏", url: "/" },
  "2026-10-20": { title: "🪔 दीपावली!", body: "माँ लक्ष्मी की पूजा विधि देखें — शुभ दीपावली!", url: "/lakshmi-puja-vidhi" },
  "2026-10-24": { title: "☀️ छठ पूजा", body: "सूर्यदेव को प्रणाम — छठ की शुभकामनाएं 🙏", url: "/panchang" },
  "2026-11-01": { title: "🙏 देव उठनी एकादशी", body: "विवाह के शुभ मुहूर्त खुले — मुहूर्त देखें", url: "/muhurat" },
};

// ── Ekadashi dates 2026 ───────────────────────────────────────────────────────
const EKADASHI = new Set([
  "2026-01-06","2026-01-21","2026-02-05","2026-02-20",
  "2026-03-06","2026-03-22","2026-04-05","2026-04-20",
  "2026-05-05","2026-05-20","2026-06-03","2026-06-18",
  "2026-07-03","2026-07-17","2026-08-01","2026-08-17",
  "2026-08-30","2026-09-15","2026-09-29","2026-10-14",
  "2026-10-29","2026-11-13","2026-11-27","2026-12-13","2026-12-27",
]);

// ── Broadcast helper ──────────────────────────────────────────────────────────
async function broadcast(payload: { title: string; body: string; url: string; tag?: string }) {
  const subs = await db.select().from(pushSubscriptions);
  if (subs.length === 0) return;

  const json = JSON.stringify(payload);
  const results = await Promise.allSettled(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          json
        );
      } catch (err: unknown) {
        // 410 Gone = subscription expired; clean it up
        if ((err as { statusCode?: number }).statusCode === 410) {
          await db.delete(pushSubscriptions).where(eq(pushSubscriptions.endpoint, sub.endpoint));
        }
      }
    })
  );
  logger.info({ tag: payload.tag, total: subs.length, settled: results.length }, "Broadcast sent");
}

// ── Start all cron jobs ───────────────────────────────────────────────────────
export function startScheduler() {
  const TZ = { timezone: "Asia/Kolkata" };

  // ── 7:00 AM IST — Panchang post to Facebook + Instagram ─────────────────
  // X is handled by cron-job.org (5 slots via /api/social/run-now).
  // FB + IG still post from here for the panchang (7AM slot only).
  cron.schedule("0 7 * * *", () => {
    void (async () => {
      if (!metaConfigured()) {
        logger.warn("Meta skipped — META_PAGE_ACCESS_TOKEN / META_PAGE_ID / META_IG_USER_ID not set");
        return;
      }
      try {
        const content   = buildDailyContent();
        const buffer    = renderPoster(content);
        const baseUrl   = getSocialBaseUrl();
        const token     = Buffer.from(new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10)).toString("base64url");
        const imageUrl  = `${baseUrl}/api/social/poster/${token}`;
        const timestamp = new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString();
        const logEntries: PostResult[] = [];

        const [fb, ig] = await Promise.allSettled([
          postToFacebook(buffer, content.caption),
          postToInstagram(imageUrl, content.caption),
        ]);
        logEntries.push(
          {
            timestamp, contentType: "panchang", platform: "facebook",
            success: fb.status === "fulfilled",
            id:    fb.status === "fulfilled" ? fb.value : undefined,
            error: fb.status === "rejected"  ? String((fb as PromiseRejectedResult).reason) : undefined,
          },
          {
            timestamp, contentType: "panchang", platform: "instagram",
            success: ig.status === "fulfilled",
            id:    ig.status === "fulfilled" ? ig.value : undefined,
            error: ig.status === "rejected"  ? String((ig as PromiseRejectedResult).reason) : undefined,
          },
        );
        if (logEntries.length > 0) await appendLog(logEntries);
        logger.info({
          facebook:  fb.status === "fulfilled" ? fb.value : String((fb as PromiseRejectedResult).reason),
          instagram: ig.status === "fulfilled" ? ig.value : String((ig as PromiseRejectedResult).reason),
        }, "📱 Meta daily panchang post complete");

        await cleanupOldPosters();
      } catch (err) {
        logger.error({ err }, "Meta daily post failed");
      }
    })();
  }, TZ);

  // ── X posting helper — shared by all 5 slots ─────────────────────────────
  async function runXSlot(contentType: ContentType) {
    const slot = SLOTS.find(s => s.contentType === contentType);
    const label = slot?.label ?? contentType;
    const timestamp = new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString();
    if (!xConfigured()) {
      logger.warn({ contentType }, "X slot skipped — X secrets not set");
      return;
    }
    try {
      const data = await fetchContent(contentType);
      if (!data) {
        logger.warn({ contentType }, "X slot skipped — content fetch returned null");
        await appendLog([{ timestamp, contentType, platform: "x", success: false, error: "Content fetch returned null" }]);
        return;
      }
      const buffer  = renderContentPoster(data);
      const caption = generateCaption(data);
      const result  = await postToX(buffer, caption, contentType);
      await appendLog([{ timestamp, contentType, platform: "x", ...result }]);
      logger.info({ contentType: label, ...result }, `📱 X slot posted`);
    } catch (err) {
      logger.error({ err, contentType }, "X slot failed");
    }
  }

  // ── 7:00 AM IST — X panchang post ─────────────────────────────────────
  cron.schedule("0 7 * * *", () => { void runXSlot("panchang"); }, TZ);

  // ── 9:00 AM IST — X rashifal post ──────────────────────────────────────
  cron.schedule("0 9 * * *", () => { void runXSlot("rashifal"); }, TZ);

  // ── 11:00 AM IST — X lucky post ────────────────────────────────────────
  cron.schedule("0 11 * * *", () => { void runXSlot("lucky"); }, TZ);

  // ── 1:00 PM IST — X kundli post ────────────────────────────────────────
  cron.schedule("0 13 * * *", () => { void runXSlot("kundli"); }, TZ);

  // ── 3:00 PM IST — X prediction post ────────────────────────────────────
  cron.schedule("0 15 * * *", () => { void runXSlot("prediction"); }, TZ);

  // ── 6:00 PM IST — Daily X posting summary (Step 8) ────────────────────
  // Reads today's log, totals up successes, failures, and estimated cost,
  // and prints a one-line summary to the server log. No API calls.
  cron.schedule("0 18 * * *", () => {
    void (async () => {
      try {
        const entries = await readLog();
        const xEntries = entries.filter(e => e.platform === "x" || e.platform === "dry-run");
        const successes = xEntries.filter(e => e.success).length;
        const failures  = xEntries.filter(e => !e.success).length;
        const totalCost = (successes * X_COST_PER_POST_USD).toFixed(4);

        logger.info({
          date: new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10),
          xPostsTotal:   xEntries.length,
          successes,
          failures,
          estimatedCostUSD: Number(totalCost),
          slots: xEntries.map(e => ({ type: e.contentType, ok: e.success })),
        }, `📊 Daily X summary — ${successes}/5 posted — $${totalCost} spent`);
      } catch (err) {
        logger.error({ err }, "Daily summary failed");
      }
    })();
  }, TZ);

  // Push notification crons — gated on VAPID config
  const vapidReady = initWebPush();
  if (!vapidReady) {
    logger.info("📅 Social scheduler started (push notifications disabled — VAPID keys not set)");
    return;
  }

  // 6:30 AM — Morning greeting + rashifal nudge
  cron.schedule("30 6 * * *", () => {
    void broadcast({
      title: "🌅 शुभ प्रभात जी!",
      body: "आज का राशिफल और पंचांग तैयार है — AI पंडित जी तैयार हैं 🙏",
      url: "/rashifal",
      tag: "morning",
    });
  }, TZ);

  // 8:00 AM — Rahukaal warning (dynamic per weekday)
  cron.schedule("0 8 * * *", () => {
    const day = new Date().getDay();
    void broadcast({
      title: "⚠️ राहुकाल चेतावनी",
      body: `आज राहुकाल: ${RAHUKAAL[day]} — इस समय बड़े काम न करें`,
      url: "/panchang",
      tag: "rahukaal",
    });
  }, TZ);

  // 12:00 PM — Abhijit muhurta
  cron.schedule("0 12 * * *", () => {
    void broadcast({
      title: "☀️ अभिजित मुहूर्त",
      body: "12:00–12:48 बजे — शुभ कार्यों के लिए उत्तम समय!",
      url: "/panchang",
      tag: "abhijit",
    });
  }, TZ);

  // 7:00 PM — Sandhya puja
  cron.schedule("0 19 * * *", () => {
    void broadcast({
      title: "🪔 संध्या काल",
      body: "आज की पूजा के लिए AI पंडित जी तैयार हैं 🙏",
      url: "/puja-akashvani",
      tag: "sandhya",
    });
  }, TZ);

  // 9:00 PM — Tomorrow rashifal
  cron.schedule("0 21 * * *", () => {
    void broadcast({
      title: "📅 कल का राशिफल जानें",
      body: "कल की ग्रह स्थिति और अपना भाग्य अभी देखें",
      url: "/rashifal",
      tag: "evening-rashifal",
    });
  }, TZ);

  // Monday 8:00 AM — Weekly rashifal
  cron.schedule("0 8 * * 1", () => {
    void broadcast({
      title: "📅 साप्ताहिक राशिफल",
      body: "इस सप्ताह आपकी राशि के लिए क्या है? अभी देखें",
      url: "/rashifal",
      tag: "weekly-rashifal",
    });
  }, TZ);

  // Friday 8:00 AM — Lakshmi puja reminder
  cron.schedule("0 8 * * 5", () => {
    void broadcast({
      title: "🌺 शुक्रवार — माँ लक्ष्मी",
      body: "आज लक्ष्मी पूजा का शुभ दिन — विधि और मंत्र जानें 🙏",
      url: "/lakshmi-puja-vidhi",
      tag: "friday-lakshmi",
    });
  }, TZ);

  // 7:00 AM — Festival & Ekadashi check
  cron.schedule("0 7 * * *", () => {
    const today = new Date();
    // IST date string
    const ist = new Date(today.getTime() + 5.5 * 60 * 60 * 1000);
    const dateStr = ist.toISOString().slice(0, 10);

    if (EKADASHI.has(dateStr)) {
      void broadcast({
        title: "🙏 आज एकादशी व्रत है",
        body: "एकादशी की पूजा विधि और व्रत कथा जानें — संकटहरण पर",
        url: "/ekadashi-2026",
        tag: "ekadashi",
      });
    }

    const festival = FESTIVALS[dateStr];
    if (festival) {
      void broadcast({ ...festival, tag: "festival" });
    }
  }, TZ);

  logger.info("📅 Notification scheduler started (IST)");
}
