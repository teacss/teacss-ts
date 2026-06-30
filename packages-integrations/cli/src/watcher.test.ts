import { expect, it } from "bun:test";
import type { ResolvedCliOptions } from "./types";
import { resolveWatchFiles, resolveWatchPatterns } from "./watcher";

function options(entries: ResolvedCliOptions["entries"]): Pick<ResolvedCliOptions, "cwd" | "entries"> {
  return {
    cwd: "/repo",
    entries,
  };
}

it("derives watch roots from resolved CLI entries instead of top-level patterns", () => {
  const patterns = resolveWatchPatterns(
    options([
      {
        patterns: ["src/**/*"],
        outFile: "tea.css",
        rewrite: false,
        splitCss: true,
      },
    ]),
  );

  expect(patterns).toEqual(["/repo/src"]);
});

it("dedupes watch roots across command-line and config entries", () => {
  const patterns = resolveWatchPatterns(
    options([
      {
        patterns: ["src/**/*", "stories/**/*.tsx"],
        outFile: "tea.css",
        rewrite: false,
        splitCss: true,
      },
      {
        patterns: ["src/**/*", "docs/*.md"],
        outFile: "docs.css",
        rewrite: false,
        splitCss: true,
      },
    ]),
  );

  expect(patterns).toEqual(["/repo/src", "/repo/stories/**/*.tsx", "/repo/docs/*.md"]);
});

it("combines resolved watch roots with current source and config files", () => {
  const watched = resolveWatchFiles(
    options([
      {
        patterns: ["src/**/*", "stories/**/*"],
        outFile: "tea.css",
        rewrite: false,
        splitCss: true,
      },
    ]),
    ["/repo/src/index.css"],
    ["/repo/teacss.config.ts", "/repo/src"],
  );

  expect(watched).toEqual(["/repo/src", "/repo/stories", "/repo/src/index.css", "/repo/teacss.config.ts"]);
});
