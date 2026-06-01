---
name: Vite SPA – all deps go in devDependencies
description: Placing packages in `dependencies` on a Vite frontend artifact causes pnpm to hoist them separately, creating duplicate React instances and breaking hooks.
---

## Rule
In any artifact that is a pure Vite SPA (no server runtime), every package — including react, react-dom, and all React-compatible libs — must go in `devDependencies`. The `dependencies` field should remain empty or be omitted.

**Why:** pnpm resolves `dependencies` and `devDependencies` differently in workspaces. Packages listed under `dependencies` can end up in a separate node_modules layer from the workspace-catalog React, creating two React instances. React's hooks system throws "Invalid hook call" whenever more than one React copy exists in the bundle.

**How to apply:** Before installing any new package into a Vite SPA (`artifacts/*` that has a `vite.config.ts` and no server entry), always add it with `--save-dev` / to `devDependencies`. The Vite bundler deduplicates everything at build time regardless.
