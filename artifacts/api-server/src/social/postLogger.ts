// ─── postLogger.ts ───────────────────────────────────────────────────────────
// Writes daily social-post results to logs/YYYY-MM-DD.json so you can
// review what was posted, when, and whether it succeeded.
//
// Log file location:  <project root>/logs/YYYY-MM-DD.json
// Each file is an array of PostResult objects, one entry per platform.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

// Store logs in a "logs" folder at the project root
const LOG_DIR = join(process.cwd(), "logs");

export interface PostResult {
  timestamp: string;      // ISO timestamp (IST)
  contentType: string;    // e.g. "panchang", "rashifal"
  platform: string;       // "facebook" | "instagram" | "x" | "dry-run"
  success: boolean;
  id?: string;            // tweet ID / post ID on success
  error?: string;         // error message on failure
  caption?: string;       // caption that was/would be posted
}

/** Append one or more results to today's log file. Creates the file if needed. */
export async function appendLog(results: PostResult[]): Promise<void> {
  // Make sure the logs directory exists
  await mkdir(LOG_DIR, { recursive: true });

  // IST date string for the filename
  const ist = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  const dateStr = ist.toISOString().slice(0, 10);
  const logPath = join(LOG_DIR, `${dateStr}.json`);

  // Read existing entries (empty array if file doesn't exist yet)
  let existing: PostResult[] = [];
  try {
    existing = JSON.parse(await readFile(logPath, "utf-8")) as PostResult[];
  } catch {
    // File doesn't exist yet — start fresh
  }

  // Append new results and write back
  await writeFile(logPath, JSON.stringify([...existing, ...results], null, 2), "utf-8");
}

/** Read log entries for a specific date (defaults to today IST). */
export async function readLog(dateStr?: string): Promise<PostResult[]> {
  const date = dateStr ?? new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const logPath = join(LOG_DIR, `${date}.json`);
  try {
    return JSON.parse(await readFile(logPath, "utf-8")) as PostResult[];
  } catch {
    return []; // no log yet for this date
  }
}
