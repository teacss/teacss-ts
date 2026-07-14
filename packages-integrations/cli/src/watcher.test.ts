import { expect, it } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "./index";
import type { ResolvedCliOptions } from "./types";
import { getWatcher, isOutputFile, resolveWatchFiles, resolveWatchPatterns } from "./watcher";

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

it("combines resolved watch roots with current source and config sources", () => {
  const watched = resolveWatchFiles(
    options([
      {
        patterns: ["src/**/*", "stories/**/*"],
        outFile: "tea.css",
        rewrite: false,
        splitCss: true,
      },
    ]),
    ["/repo/src/app.css"],
    ["/repo/index.css", "/repo/src"],
  );

  expect(watched).toEqual(["/repo/src", "/repo/stories", "/repo/src/app.css", "/repo/index.css"]);
});

it("recognizes relative output keys from absolute watcher event paths", () => {
  expect(isOutputFile("/repo", ["tea.css", "/repo/generated/docs.css"], "/repo/tea.css")).toEqual(true);
  expect(isOutputFile("/repo", ["tea.css", "/repo/generated/docs.css"], "/repo/generated/docs.css")).toEqual(true);
  expect(isOutputFile("/repo", ["tea.css", "/repo/generated/docs.css"], "/repo/src/app.css")).toEqual(false);
});

async function waitFor(check: () => boolean) {
  for (let attempt = 0; attempt < 60; attempt++) {
    if (check()) return;
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw new Error("timed out waiting for CLI watch output");
}

it("retransforms the latest source in watch mode", async () => {
  const root = mkdtempSync(join(tmpdir(), "teacss-cli-watch-"));
  const source = join(root, "index.html");
  const output = join(root, "tea.css");
  writeFileSync(source, '<div class=":css: p:4"></div>\n');

  try {
    await build({ cwd: root, patterns: ["index.html"], outFile: output, watch: true, preset: "standard", preflights: false });
    const watcher = await getWatcher();
    try {
      await waitFor(() => existsSync(output) && readFileSync(output, "utf8").includes("padding:"));
      writeFileSync(source, '<div class=":css: m:2"></div>\n');
      await waitFor(() => existsSync(output) && readFileSync(output, "utf8").includes("margin:"));
      expect(readFileSync(output, "utf8")).not.toContain("padding:");
    } finally {
      await watcher.close();
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
