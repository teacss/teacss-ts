import { expect, it } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";

it("preserves Storybook mock redirects with the security-overridden mocker", () => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "teacss-dependency-overrides-")));
  const workspaceRequire = createRequire(new URL("../package.json", import.meta.url));
  const reactRequire = createRequire(workspaceRequire.resolve("storybook-react-rsbuild"));
  const builderRequire = createRequire(reactRequire.resolve("storybook-builder-rsbuild"));
  try {
    mkdirSync(join(root, ".storybook"));
    mkdirSync(join(root, "src", "__mocks__"), { recursive: true });
    mkdirSync(join(root, "node_modules", "demo-client"), { recursive: true });
    mkdirSync(join(root, "__mocks__"));
    writeFileSync(join(root, "package.json"), '{"type":"module"}');
    writeFileSync(join(root, ".storybook", "preview.ts"), 'import { sb } from "storybook/test"; sb.mock("../src/value.js"); sb.mock("demo-client");');
    writeFileSync(join(root, "src", "value.js"), 'export const value = "original";');
    writeFileSync(join(root, "src", "__mocks__", "value.js"), 'export const value = "local mock";');
    writeFileSync(join(root, "node_modules", "demo-client", "package.json"), '{"name":"demo-client","type":"module","main":"index.js"}');
    writeFileSync(join(root, "node_modules", "demo-client", "index.js"), 'export const value = "original package";');
    writeFileSync(join(root, "__mocks__", "demo-client.js"), 'export const value = "package mock";');
    writeFileSync(join(root, "__mocks__", "fs.js"), 'export const value = "builtin mock";');
    // Resolve through the real consumer, and keep Storybook telemetry disabled
    // in a child process without changing concurrent tests' environment.
    const script = `
      import { findMockRedirect } from ${JSON.stringify(builderRequire.resolve("@vitest/mocker/redirect"))};
      import { extractMockCalls, babelParser } from ${JSON.stringify(workspaceRequire.resolve("storybook/internal/mocking-utils"))};
      const root = ${JSON.stringify(root)};
      const mocks = extractMockCalls({ previewConfigPath: root + "/.storybook/preview.ts", configDir: root + "/.storybook" }, babelParser, root, findMockRedirect);
      console.log(JSON.stringify({
        redirects: mocks.map(mock => mock.redirectPath),
        values: [(await import(mocks[0].redirectPath)).value, (await import(mocks[1].redirectPath)).value],
        builtin: findMockRedirect(root, "fs", null),
        missing: findMockRedirect(root, root + "/missing.js", null),
      }));
    `;
    const result = spawnSync(process.execPath, ["--eval", script], { cwd: root, encoding: "utf8", env: { ...process.env, STORYBOOK_DISABLE_TELEMETRY: "1" }, timeout: 10_000 });
    expect({ status: result.status, stderr: result.stderr }).toEqual({ status: 0, stderr: "" });
    const output = JSON.parse(result.stdout);
    expect(output.redirects).toEqual([join(root, "src", "__mocks__", "value.js"), join(root, "__mocks__", "demo-client.js")]);
    expect(output.values).toEqual(["local mock", "package mock"]);
    expect(output.builtin).toEqual(join(root, "__mocks__", "fs.js"));
    expect(output.missing).toEqual(null);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
