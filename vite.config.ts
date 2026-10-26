import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { pluginTeacss } from "@teacss/vite-ts";
import { defineConfig } from "vite";

const root = dirname(fileURLToPath(import.meta.url));

// Shared TS helpers and dynamic specimens own literal utilities too, so the
// pipeline covers the CSS entry's @source ranges. They are read here as data
// rather than set in a configResolved hook, which the Rust engine cannot run.
const sources = Array.from(readFileSync(resolve(root, "index.css"), "utf8").matchAll(/^@source\s+"([^"]+)";/gm), (match) => match[1]);

export default defineConfig({
  root,
  plugins: [
    pluginTeacss(undefined, {
      content: {
        pipeline: {
          include: sources.filter((source) => !source.startsWith("!")).map((source) => resolve(root, source)),
          exclude: sources.filter((source) => source.startsWith("!")).map((source) => resolve(root, source.slice(1))),
        },
      },
    }),
  ],
  build: {
    rolldownOptions: {
      // Specimen snippets use React function names as copyable tag names.
      output: { keepNames: true },
    },
  },
});
