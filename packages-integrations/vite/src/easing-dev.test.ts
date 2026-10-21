import { afterEach, expect, it, spyOn } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import * as lightningcss from "lightningcss";
import { createServer } from "vite";
import { pluginTeacss } from "./index";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

function fixture(files: Record<string, string>) {
  const base = join(import.meta.dir, ".tmp");
  mkdirSync(base, { recursive: true });
  const root = mkdtempSync(join(base, "easing-dev-"));
  roots.push(root);
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), content);
  }
  return root;
}

it("compiles the dev stylesheet without the repair visitor and still repairs authored CSS", async () => {
  const root = fixture({
    "index.html": '<script type="module" src="/main.js"></script>',
    "main.js": '// @teacss-include\nimport "virtual:teacss.css"; import "./user.css"; document.body.className = "p:4";',
    "index.css": '@presets "standard"; @source "./main.js"; @teacss;',
    "user.css": ".curve { animation-timing-function: cubic-bezier(calc(-1),-2,calc(-1),3); }",
  });
  const visitors = new Map<string, string[]>();
  const original = lightningcss.bundleAsync;
  const bundle = spyOn(lightningcss, "bundleAsync").mockImplementation((options) => {
    // Calling the factory on a copy shows which callbacks Lightning CSS would serialize nodes for.
    const visitor = typeof options.visitor === "function" ? options.visitor.call({ ...options }, { addDependency() {} }) : options.visitor;
    visitors.set(options.filename, Object.keys(visitor ?? {}));
    return original(options);
  });
  const server = await createServer({ root, configFile: false, logLevel: "silent", plugins: pluginTeacss(join(root, "index.css")), server: { middlewareMode: true } });
  try {
    await server.transformRequest("/main.js");
    expect((await server.transformRequest("/__tea.css"))?.code).toContain("padding: calc(var(--spacing) * 4)");
    expect((await server.transformRequest("/user.css"))?.code).toContain("cubic-bezier(0, -2, 0, 3)");
    expect(visitors.get("/__tea.css")).toEqual([]);
    expect(visitors.get(join(root, "user.css"))).toEqual(expect.arrayContaining(["Rule", "Declaration"]));
  } finally {
    bundle.mockRestore();
    await server.close();
  }
});
