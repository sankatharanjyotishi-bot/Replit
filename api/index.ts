/**
 * Vercel Serverless Function — Express API entry point
 *
 * Vercel bundles this file (and all workspace imports it pulls in) with
 * esbuild at deploy time.  No `app.listen()` is needed — Vercel calls the
 * exported Express app directly as a Node.js HTTP handler.
 *
 * Required env vars (set in Vercel dashboard → Settings → Environment Variables):
 *   DATABASE_URL   — PostgreSQL connection string
 *   SESSION_SECRET — JWT / session signing secret
 */

import app from '../artifacts/api-server/src/app.js';

if (!process.env.SESSION_SECRET) {
  throw new Error(
    'SESSION_SECRET environment variable is required but was not provided.',
  );
}

export default app;
