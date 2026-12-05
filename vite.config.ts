import { defineConfig, type Plugin } from "vitest/config";
import react from "@vitejs/plugin-react";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

// Offline chalane ke liye: build ke baad saari files ki list ke saath sw.js bana deta hai (koi extra package nahi).
// Har build mein files badle to version badal jaata hai, isliye phone par purana cache apne aap hat jaata hai.
function offlineWorker(): Plugin {
  let outDir = "dist";
  return {
    name: "noor-offline-worker",
    apply: "build",
    configResolved(cfg) {
      outDir = cfg.build.outDir;
    },
    closeBundle() {
      const files: string[] = [];
      const walk = (dir: string) => {
        for (const name of readdirSync(dir)) {
          const full = join(dir, name);
          if (statSync(full).isDirectory()) walk(full);
          else files.push(relative(outDir, full).split(sep).join("/"));
        }
      };
      walk(outDir);
      const list = files.filter((f) => f !== "sw.js").sort();
      const hash = createHash("sha1");
      for (const f of list) hash.update(f).update(readFileSync(join(outDir, f)));
      const version = hash.digest("hex").slice(0, 10);
      const urls = ["./", ...list];
      writeFileSync(
        join(outDir, "sw.js"),
        `// Auto-generated (vite.config.ts). Offline ke liye saari files phone mein rakhta hai.
const CACHE = "noor-${version}";
const FILES = ${JSON.stringify(urls)};
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((u) => new URL(u, self.registration.scope).href))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("noor-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req).catch(() => (req.mode === "navigate" ? caches.match(new URL("./", self.registration.scope).href) : Response.error()));
    }),
  );
});
`,
      );
    },
  };
}

// Mummy ka phone: Galaxy J2 (2018), Android 7.1.1, Chrome 119, Samsung Internet 20 (Chromium 106 par bana).
// Isliye build target Chrome 96 rakha hai, jo in dono par chalta hai.
// base "./" : GitHub Pages ke andar (/noor-e-aamaal/) ya kahin bhi, bina badlaav ke chalta hai.
export default defineConfig({
  base: "./",
  plugins: [react(), offlineWorker()],
  build: { target: "chrome96" },
  test: { environment: "node", include: ["src/**/*.test.ts"] },
});
