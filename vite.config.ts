import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { pluginTeacss } from "@teacss/vite";
import { defineConfig } from "vite";

const root = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root,
  plugins: [
    pluginTeacss(undefined, {
      configResolved(config) {
        // Shared TS helpers and dynamic specimens own literal utilities too.
        // Keep their include/exclude ranges authored in the CSS entry.
        const sources = config.content?.filesystem ?? [];
        config.content = {
          ...config.content,
          pipeline: {
            include: sources.filter((source) => !source.startsWith("!")).map((source) => resolve(root, source)),
            exclude: sources.filter((source) => source.startsWith("!")).map((source) => resolve(root, source.slice(1))),
          },
        };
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
