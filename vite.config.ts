// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  // Nitro defaults to the cloudflare-module preset, which emits a Worker bundle Vercel
  // cannot serve. Pin vercel so `vite build` writes .vercel/output (Build Output API v3)
  // both locally and in CI; NITRO_PRESET still wins if another target is needed.
  // Lovable's own builds pin LOVABLE_NITRO_PRESET and ignore this.
  nitro: { preset: process.env["NITRO_PRESET"] ?? "vercel" },
});
