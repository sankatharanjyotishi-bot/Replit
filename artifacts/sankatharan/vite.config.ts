import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";

// PORT is only required when running a dev/preview server (not during `vite build`).
// On Vercel and other CI build environments PORT is not set.
const rawPort = process.env.PORT;
const port = rawPort ? Number(rawPort) : 3000;

if (rawPort && (Number.isNaN(port) || port <= 0)) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

// BASE_PATH defaults to "/" for Vercel / production builds.
// Replit workflows inject the real sub-path via the env var.
const basePath = process.env.BASE_PATH ?? "/";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
  base: basePath,
  plugins: [
    react(),
    tailwindcss(),
    // Dev-server redirect: /index.html → / (301)
    // Prevents Google indexing two identical URLs in the development environment.
    // Production equivalent is the [[services.production.redirects]] entry in artifact.toml.
    {
      name: "redirect-index-html",
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          if (req.url === "/index.html") {
            // Upgrade to a proper Node ServerResponse redirect
            const res = _res as import("node:http").ServerResponse;
            res.writeHead(301, { Location: "/" });
            res.end();
            return;
          }
          next();
        });
      },
    },
    // Replit-only plugins — skipped in Vercel / CI builds
    ...(process.env.REPL_ID !== undefined
      ? [
          runtimeErrorOverlay(),
          ...(process.env.NODE_ENV !== "production"
            ? [
                await import("@replit/vite-plugin-cartographer").then((m) =>
                  m.cartographer({
                    root: path.resolve(import.meta.dirname, ".."),
                  }),
                ),
                await import("@replit/vite-plugin-dev-banner").then((m) =>
                  m.devBanner(),
                ),
              ]
            : []),
        ]
      : []),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      "@assets": path.resolve(import.meta.dirname, "..", "..", "attached_assets"),
    },
    dedupe: ["react", "react-dom"],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
    target: "esnext",
    rollupOptions: {
      output: {
        manualChunks: {
          "vendor-react":   ["react", "react-dom"],
          "vendor-query":   ["@tanstack/react-query"],
          "vendor-motion":  ["framer-motion"],
          "vendor-ui":      ["lucide-react"],
        },
      },
    },
    reportCompressedSize: false,
    chunkSizeWarningLimit: 700,
  },
  server: {
    port,
    strictPort: true,
    host: "0.0.0.0",
    allowedHosts: true,
    fs: {
      strict: true,
    },
  },
  preview: {
    port,
    host: "0.0.0.0",
    allowedHosts: true,
  },
});
