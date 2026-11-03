import { afterEach, expect, it } from "bun:test";
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { collectBundledAssets } from "@teacss/runtime/internal/bundled-assets";
import { ensureFreshBuild } from "../../../scripts/test-build-cache";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, "..", "..", "..");
// `bin/teacss-cli.mjs` runs this module as the `teacss-cli` command.
const bin = join(here, "..", "dist", "cli.mjs");

function buildBin() {
  ensureFreshBuild({
    command: ["bun", "run", "--filter", "@teacss/cli", "build"],
    cwd: repoRoot,
    output: bin,
    inputs: [
      join(here, "..", "src"),
      join(here, "..", "package.json"),
      join(here, "..", "tsdown.config.mts"),
      join(repoRoot, "packages-integrations", "directives", "src"),
      join(repoRoot, "packages-engine", "config", "src"),
      join(repoRoot, "packages-engine", "core", "src"),
      join(repoRoot, "packages-engine", "runtime", "src"),
    ],
    missingMessage: "[cli.test] dist cli missing after `bun run --filter @teacss/cli build`",
  });
  if (!existsSync(bin)) throw new Error("[cli.test] dist cli missing");
}

buildBin();

const dirs: string[] = [];
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

it("`teacss-cli --help` prints usage and exits 0", () => {
  const res = spawnSync("node", [bin, "--help"], { encoding: "utf8" });
  expect(res.status).toBe(0);
  expect(res.stdout).toContain("Usage:");
  expect(res.stdout).toContain("CSS entry file or project root");
  expect(res.stdout).toContain("disable with --no-preflights");
  expect(res.stdout).toContain("CSS source output mode");
  expect(res.stdout).toContain("--rewrite");
  expect(res.stdout).not.toContain("--write-transformed");
  expect(res.stdout).not.toContain("sort [...patterns]");
  expect(res.stdout).not.toContain("Sort TeaCSS class names");
});

it("rejects the removed --write-transformed option", () => {
  const res = spawnSync("node", [bin, "--write-transformed"], { encoding: "utf8" });
  expect(res.status).toBe(1);
  expect(res.stderr).toContain("Unknown option");
});

it("requires an explicit preset when no CSS entry exists", () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-cli-"));
  dirs.push(dir);
  writeFileSync(join(dir, "index.html"), '<div class="p:4"></div>\n');

  const res = spawnSync("node", [bin, "index.html", "--stdout", "--no-preflights"], {
    cwd: dir,
    encoding: "utf8",
    env: { ...process.env, CI: "", NODE_ENV: "production" },
  });

  expect(res.status).toEqual(1);
  expect(res.stderr).toContain("No TeaCSS CSS entry was found");
  expect(res.stderr).toContain("--preset standard");
});

it("uses an explicitly selected standard preset and keeps --stdout pure", () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-cli-"));
  dirs.push(dir);
  writeFileSync(join(dir, "index.html"), '<div class="p:4"></div>\n');

  const res = spawnSync("node", [bin, "index.html", "--stdout", "--no-preflights", "--preset", "standard"], {
    cwd: dir,
    encoding: "utf8",
    env: { ...process.env, CI: "", NODE_ENV: "production" },
  });

  expect(res.status).toEqual(0);
  expect(res.stdout).toContain("padding");
  expect(res.stdout).not.toContain("TeaCSS v");
  expect(res.stdout).not.toContain("TeaCSS for production");
});

it("reads the declarations of every file under a directory an @source names", () => {
  const base = join(here, ".tmp");
  mkdirSync(base, { recursive: true });
  const dir = mkdtempSync(join(base, "teacss-cli-"));
  dirs.push(dir);
  mkdirSync(join(dir, "styles"));
  writeFileSync(join(dir, "styles", "card.css"), '@shortcut card "p:4";\n');
  writeFileSync(join(dir, "index.css"), '@presets "standard";\n@source "./styles";\n@teacss;\n');
  writeFileSync(join(dir, "index.html"), '<div class="card m:2"></div>\n');

  const res = spawnSync("node", [bin, "index.html", "--stdout", "--no-preflights"], {
    cwd: dir,
    encoding: "utf8",
    env: { ...process.env, CI: "", NODE_ENV: "production" },
  });

  expect(res.status).toEqual(0);
  expect(res.stderr).not.toContain("@source");
  expect(res.stdout).toContain("margin");
  expect(res.stdout).toContain(".card");
  expect(res.stdout).not.toContain("@source");
});

it("stdout retains valid embedded fonts without writing sidecars", () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-cli-fonts-"));
  dirs.push(dir);
  writeFileSync(join(dir, "index.html"), '<div class="font-family:sans">Hello</div>');
  const result = spawnSync("node", [bin, "index.html", "--stdout", "--preset", "standard"], { cwd: dir, encoding: "utf8" });
  expect(result.status).toBe(0);
  expect(collectBundledAssets(result.stdout)).toHaveLength(4);
  expect(result.stdout).not.toContain("TeaCSS v");
  expect(readdirSync(dir)).toEqual(["index.html"]);
});

it("checks a project without requiring scan patterns or writing CSS", () => {
  const base = join(here, ".tmp");
  mkdirSync(base, { recursive: true });
  const dir = mkdtempSync(join(base, "teacss-cli-"));
  dirs.push(dir);
  writeFileSync(join(dir, "index.css"), '@presets "standard";\n@source "./src/**/*.html";\n@teacss;\n');

  const res = spawnSync("node", [bin, "--check"], { cwd: dir, encoding: "utf8" });

  expect(res.status).toEqual(0);
  expect(res.stdout).toContain("TeaCSS project check");
  expect(res.stdout).toContain(join(dir, "index.css"));
  expect(res.stdout).toContain("@teacss/preset-standard");
  expect(res.stdout).toContain("./src/**/*.html");
  expect(existsSync(join(dir, "tea.css"))).toEqual(false);
});

it("rejects --stdout together with --out-file", () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-cli-"));
  dirs.push(dir);
  writeFileSync(join(dir, "index.html"), '<div class="p:4"></div>\n');

  const res = spawnSync("node", [bin, "index.html", "--stdout", "--out-file", "tea.css", "--preset", "standard"], { cwd: dir, encoding: "utf8" });

  expect(res.status).toEqual(1);
  expect(res.stderr).toContain("Cannot use --stdout and --out-file at the same time");
});

it("fails the build under --unmatched error with suggestions and without rewriting sources", () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-cli-"));
  dirs.push(dir);
  const source = '<div class=":css: p:4"></div><span class="d:flx"></span>\n';
  writeFileSync(join(dir, "index.html"), source);

  const res = spawnSync("node", [bin, "index.html", "--out-file", "tea.css", "--no-preflights", "--rewrite", "--unmatched", "error", "--preset", "standard"], {
    cwd: dir,
    encoding: "utf8",
    env: { ...process.env, CI: "", NODE_ENV: "production" },
  });

  expect(res.status).toEqual(1);
  expect(res.stderr).toContain("matched no rule");
  expect(res.stderr).toContain('"d:flx" (did you mean "d:flex"');
  expect(readFileSync(join(dir, "index.html"), "utf8")).toEqual(source);
  expect(existsSync(join(dir, "tea.css"))).toEqual(false);
});

it("stays silent about unmatched tokens under --unmatched off", () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-cli-"));
  dirs.push(dir);
  writeFileSync(join(dir, "index.html"), '<div class="p:4 text-decoration-line:underline"></div>\n');

  const res = spawnSync("node", [bin, "index.html", "--stdout", "--no-preflights", "--unmatched", "off", "--preset", "standard"], {
    cwd: dir,
    encoding: "utf8",
    env: { ...process.env, CI: "", NODE_ENV: "production" },
  });

  expect(res.status).toEqual(0);
  expect(res.stderr).not.toContain("unmatched");
});

it("stays silent about unmatched tokens by default (diagnostics are opt-in)", () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-cli-"));
  dirs.push(dir);
  writeFileSync(join(dir, "index.html"), '<div class="p:4 text-decoration-line:underline"></div>\n');

  const res = spawnSync("node", [bin, "index.html", "--stdout", "--no-preflights", "--preset", "standard"], {
    cwd: dir,
    encoding: "utf8",
    env: { ...process.env, CI: "", NODE_ENV: "production" },
  });

  expect(res.status).toEqual(0);
  expect(res.stderr).not.toContain("unmatched");
});

it("warns with suggestions under --unmatched warn", () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-cli-"));
  dirs.push(dir);
  // Inline `style` attributes are scanned too, so a CSS property name a prefix sets is not reported.
  writeFileSync(join(dir, "index.html"), '<div class="p:4 d:flx" style="width:10px; display:flex"></div>\n');

  const res = spawnSync("node", [bin, "index.html", "--stdout", "--no-preflights", "--unmatched", "warn", "--preset", "standard"], {
    cwd: dir,
    encoding: "utf8",
    env: { ...process.env, CI: "", NODE_ENV: "production" },
  });

  expect(res.status).toEqual(0);
  expect(res.stderr).toContain('"d:flx" (did you mean "d:flex"');
  expect(res.stderr).not.toContain("width:10px");
  expect(res.stderr).not.toContain("display:flex");
});

it("scans a scoped fragment @shortcut token and composes its inner condition", () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-cli-fragment-"));
  dirs.push(dir);
  const presetSpecifier = join(repoRoot, "packages-presets/preset-standard/dist/index.js").replaceAll("\\", "/");
  writeFileSync(join(dir, "entry.css"), `@presets "${presetSpecifier}";\n@shortcut popup-surface "p:1 bg-color:gray-200@hover";\n@source "./index.html";\n@teacss;\n`);
  writeFileSync(join(dir, "index.html"), '<div class="popup-surface@[&::picker(select)]"></div>\n');

  const res = spawnSync("node", [bin, "index.html", "--stdout", "--no-preflights", "-c", "entry.css"], {
    cwd: dir,
    encoding: "utf8",
    env: { ...process.env, CI: "", NODE_ENV: "production" },
  });

  expect(res.status).toEqual(0);
  expect(res.stdout).toContain("::picker(select){padding:");
  expect(res.stdout).toContain(":hover::picker(select){background-color:");
});

it("rejects an invalid --split-css mode", () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-cli-"));
  dirs.push(dir);
  writeFileSync(join(dir, "input.css"), ".btn { color: red; }\n");

  const res = spawnSync("node", [bin, "input.css", "--split-css", "banana"], { cwd: dir, encoding: "utf8" });

  expect(res.status).toEqual(1);
  expect(res.stderr).toContain('Invalid --split-css mode "banana"');
});

it("uses a relative source path in generated CSS", () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-cli-"));
  dirs.push(dir);
  writeFileSync(join(dir, "input.css"), ".btn { color: red; }\n");

  const res = spawnSync("node", [bin, "input.css", "--out-file", "tea.css", "--preset", "standard", "--no-preflights"], {
    cwd: dir,
    encoding: "utf8",
    env: { ...process.env, CI: "", NODE_ENV: "production" },
  });

  expect(res.status).toEqual(0);
  const css = readFileSync(join(dir, "tea.css"), "utf8");
  expect(css).toContain("/* Source: input.css */");
  expect(css).not.toContain(dir);
});

it("leads merged output with the first source's byte order mark and keeps every other out of it", () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-cli-bom-"));
  dirs.push(dir);
  writeFileSync(join(dir, "a.css"), "﻿.a{color:red}\n");
  writeFileSync(join(dir, "b.css"), "﻿.b{color:blue}\n");

  const res = spawnSync("node", [bin, "*.css", "--out-file", "out/tea.css", "--preset", "standard", "--no-preflights"], {
    cwd: dir,
    encoding: "utf8",
    env: { ...process.env, CI: "", NODE_ENV: "production" },
  });

  expect(res.status).toEqual(0);
  expect(readFileSync(join(dir, "out/tea.css"), "utf8")).toEqual("﻿/* Source: a.css */\n.a{color:red}\n/* Source: b.css */\n.b{color:blue}");
});

it("omits source comments from minified CSS", () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-cli-"));
  dirs.push(dir);
  writeFileSync(join(dir, "input.css"), ".btn { color: red; }\n");

  const res = spawnSync("node", [bin, "input.css", "--out-file", "tea.css", "--minify", "--preset", "standard", "--no-preflights"], {
    cwd: dir,
    encoding: "utf8",
    env: { ...process.env, CI: "", NODE_ENV: "production" },
  });

  expect(res.status).toEqual(0);
  expect(readFileSync(join(dir, "tea.css"), "utf8")).not.toContain("/* Source:");
});

it("reports an unknown fallback preset at the CLI boundary", () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-cli-"));
  dirs.push(dir);
  writeFileSync(join(dir, "index.html"), '<div class="p:4"></div>\n');

  const res = spawnSync("node", [bin, "index.html", "--stdout", "--preset", "toString"], { cwd: dir, encoding: "utf8" });

  expect(res.status).toEqual(1);
  expect(res.stderr).toContain('Unknown preset "toString"');
});

it("emits preflight variables when the only utility comes from @apply", () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-cli-apply-"));
  dirs.push(dir);
  writeFileSync(join(dir, "input.css"), ".btn { @apply p:4; }\n");

  const res = spawnSync("node", [bin, "input.css", "--out-file", "tea.css", "--preset", "standard"], { cwd: dir, encoding: "utf8" });

  expect(res.status).toBe(0);
  const css = readFileSync(join(dir, "tea.css"), "utf8");
  expect(css).toContain("padding:");
  expect(css).toContain("--spacing:");
  expect(css).not.toContain("@apply");
});

it("rejects --config without a path", () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-cli-bare-config-"));
  dirs.push(dir);
  writeFileSync(join(dir, "index.html"), '<div class="p:4"></div>\n');

  const res = spawnSync("node", [bin, "index.html", "-c", "--preset", "standard"], { cwd: dir, encoding: "utf8" });

  expect(res.status).toBe(1);
  expect(res.stderr).toContain("--config needs a CSS entry file or project root");
  expect(res.stderr).not.toContain("Reflect.ownKeys");
});

it("does not rescan its own multi-mode output on a repeated build", () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-cli-multi-"));
  dirs.push(dir);
  writeFileSync(join(dir, "input.css"), ".btn { color: red; }\n");
  const args = [bin, "*.css", "--out-file", "bundle.css", "--split-css", "multi", "--preset", "standard", "--no-preflights"];

  const first = spawnSync("node", args, { cwd: dir, encoding: "utf8" });
  const second = spawnSync("node", args, { cwd: dir, encoding: "utf8" });

  expect(first.status).toEqual(0);
  expect(second.status).toEqual(0);
  expect(
    readdirSync(dir)
      .filter((file) => file.endsWith(".css"))
      .sort(),
  ).toEqual(["bundle.css", "input.css"]);
});

it("does not rescan a multi-mode output whose source file was deleted", () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-cli-multi-orphan-"));
  dirs.push(dir);
  writeFileSync(join(dir, "one.css"), ".one { color: red; }\n");
  writeFileSync(join(dir, "two.css"), ".two { color: blue; }\n");
  const args = [bin, "*.css", "--out-file", "bundle.css", "--split-css", "multi", "--preset", "standard", "--no-preflights"];

  const first = spawnSync("node", args, { cwd: dir, encoding: "utf8" });
  const generated = readdirSync(dir).filter((file) => /-[\da-z]{6}\.css$/.test(file));
  expect(first.status).toEqual(0);
  expect(generated.length).toEqual(2);

  // The orphan may stay on disk, but it is still this build's own output and
  // must not be read back in as a source.
  rmSync(join(dir, "one.css"));
  const second = spawnSync("node", args, { cwd: dir, encoding: "utf8" });

  expect(second.status).toEqual(0);
  // No second-generation output, and nothing carrying a doubled Source header.
  expect(readdirSync(dir).filter((file) => /-[\da-z]{6}-[\da-z]{6}\.css$/.test(file))).toEqual([]);
  for (const file of readdirSync(dir).filter((file) => file.endsWith(".css"))) {
    expect(readFileSync(join(dir, file), "utf8").split("/* Source:").length - 1).toBeLessThan(2);
  }
});

// Node, not the in-process watcher: Bun's file watching does not deliver the events of this loop.
it("settles in watch mode when font output lands in a watched root", async () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-cli-watch-fonts-"));
  dirs.push(dir);
  const fonts = join(dir, "src", "teacss-fonts");
  mkdirSync(join(dir, "src"));
  writeFileSync(join(dir, "src", "index.html"), '<p class="font-family:sans">Hello</p>\n');
  const fontTimes = () => readdirSync(fonts).map((file) => statSync(join(fonts, file)).mtimeMs);
  const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

  const child = spawn("node", [bin, "src/*.html", "--preset", "standard", "-w", "-o", "src/tea.css"], { cwd: dir, stdio: "ignore" });
  try {
    for (let attempt = 0; attempt < 300 && !(existsSync(fonts) && readdirSync(fonts).length > 0); attempt++) await pause(50);
    expect(fontTimes().length).toBeGreaterThan(0);
    await pause(1_000);
    const settled = fontTimes();
    await pause(1_000);
    expect(fontTimes()).toEqual(settled);
  } finally {
    child.kill();
  }
}, 30_000);

async function waitUntil(check: () => boolean, message: string) {
  for (let attempt = 0; attempt < 400; attempt++) {
    if (check()) return;
    await new Promise((done) => setTimeout(done, 50));
  }
  throw new Error(`timed out waiting for ${message}`);
}

it("clears the output in watch mode when a removed directory held the last sources", async () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-cli-watch-empty-"));
  dirs.push(dir);
  const output = join(dir, "tea.css");
  const read = () => (existsSync(output) ? readFileSync(output, "utf8") : "");
  mkdirSync(join(dir, "src", "x"), { recursive: true });
  writeFileSync(join(dir, "src", "x", "index.html"), '<div class="p:4"></div>\n');

  const child = spawn("node", [bin, "src/**/*.html", "--preset", "standard", "--no-preflights", "-w", "-o", "tea.css"], { cwd: dir, stdio: "ignore" });
  try {
    await waitUntil(() => read().includes("padding:"), "the first build");
    rmSync(join(dir, "src", "x"), { recursive: true });
    await waitUntil(() => !read().includes("padding:"), "the stale utility to go");
    expect(existsSync(output)).toEqual(true);
  } finally {
    child.kill();
  }
}, 30_000);

it("removes a multi-mode output this watch run wrote when its source is deleted", async () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-cli-watch-multi-"));
  dirs.push(dir);
  for (const name of ["earlier", "one", "two", "three"]) writeFileSync(join(dir, `${name}.css`), `.${name} { color: red; }\n`);
  const args = [bin, "*.css", "--split-css", "multi", "--preset", "standard", "--no-preflights", "-o", "bundle.css"];
  const outputs = (name: string) => readdirSync(dir).filter((file) => new RegExp(`^${name}-[\\da-z]{6}\\.css$`).test(file));

  expect(spawnSync("node", args, { cwd: dir, encoding: "utf8" }).status).toEqual(0);
  expect(outputs("earlier")).toHaveLength(1);
  rmSync(join(dir, "earlier.css"));

  const child = spawn("node", [...args, "-w"], { cwd: dir, stdio: "ignore" });
  try {
    await new Promise((done) => setTimeout(done, 1_500));
    rmSync(join(dir, "one.css"));
    await waitUntil(() => outputs("one").length === 0, "the output of the deleted source to go");
    expect(outputs("two")).toHaveLength(1);
    expect(outputs("three")).toHaveLength(1);
    expect(outputs("earlier")).toHaveLength(1);
  } finally {
    child.kill();
  }
}, 30_000);

it("keeps multi-mode output names when the project moves", () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-cli-multi-moved-"));
  dirs.push(dir);
  const before = join(dir, "before");
  const after = join(dir, "after");
  mkdirSync(before);
  writeFileSync(join(before, "one.css"), ".one { color: red; }\n");
  writeFileSync(join(before, "two.css"), ".two { color: blue; }\n");
  const args = [bin, "*.css", "--out-file", "bundle.css", "--split-css", "multi", "--preset", "standard", "--no-preflights"];

  expect(spawnSync("node", args, { cwd: before, encoding: "utf8" }).status).toEqual(0);
  const outputs = readdirSync(before).sort();
  renameSync(before, after);
  expect(spawnSync("node", args, { cwd: after, encoding: "utf8" }).status).toEqual(0);

  expect(outputs).toHaveLength(4);
  expect(readdirSync(after).sort()).toEqual(outputs);
});

it("keeps repeated single-mode output byte-stable", () => {
  const dir = mkdtempSync(join(tmpdir(), "teacss-cli-single-"));
  dirs.push(dir);
  writeFileSync(join(dir, "input.css"), ".btn { color: red; }\n");
  const args = [bin, "*.css", "--out-file", "bundle.css", "--split-css", "single", "--preset", "standard", "--no-preflights"];

  const first = spawnSync("node", args, { cwd: dir, encoding: "utf8" });
  const firstCss = readFileSync(join(dir, "bundle-merged.css"), "utf8");
  const second = spawnSync("node", args, { cwd: dir, encoding: "utf8" });
  const secondCss = readFileSync(join(dir, "bundle-merged.css"), "utf8");

  expect(first.status).toEqual(0);
  expect(second.status).toEqual(0);
  expect(secondCss).toEqual(firstCss);
});

it("the built CLI accepts external absolute entry patterns", () => {
  const local = mkdtempSync(join(tmpdir(), "teacss-cli-local-"));
  const external = mkdtempSync(join(tmpdir(), "teacss-cli-external-"));
  dirs.push(local, external);
  writeFileSync(join(external, "page.html"), '<div class="p:4"></div>');
  const result = spawnSync("node", [bin, `${external}/*.html`, "--stdout", "--no-preflights", "--preset", "standard"], { cwd: local, encoding: "utf8", env: { ...process.env, CI: "", NODE_ENV: "production" } });
  expect(result.status, result.stderr).toEqual(0);
  expect(result.stdout).toContain("padding:calc(var(--spacing) * 4)");
});

it("the built CLI keeps parent raw CSS before nested CSS for overlapping entry globs", () => {
  const local = mkdtempSync(join(tmpdir(), "teacss-cli-css-order-"));
  dirs.push(local);
  mkdirSync(join(local, "src", "nested"), { recursive: true });
  writeFileSync(join(local, "src", "a.css"), ".cascade-probe{color:red}");
  writeFileSync(join(local, "src", "nested", "b.css"), ".cascade-probe{color:blue}");
  const result = spawnSync("node", [bin, "src/nested/*.css", "src/**/*.css", "--stdout", "--no-preflights", "--preset", "standard"], { cwd: local, encoding: "utf8", env: { ...process.env, CI: "", NODE_ENV: "production" } });
  expect(result.status, result.stderr).toEqual(0);
  expect(result.stdout).toContain(".cascade-probe{color:red}");
  expect(result.stdout).toContain(".cascade-probe{color:blue}");
  expect(result.stdout.indexOf("color:red")).toBeLessThan(result.stdout.indexOf("color:blue"));
});
