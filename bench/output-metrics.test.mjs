import { afterEach, describe, expect, it } from "bun:test";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { collectOutputMetrics } from "./output-metrics.mjs";

let temporaryRoot;

afterEach(async () => {
  if (temporaryRoot) await rm(temporaryRoot, { force: true, recursive: true });
  temporaryRoot = undefined;
});

describe("built output metrics", () => {
  it("reports transfer sizes and decoded CSS selector coverage", async () => {
    temporaryRoot = await mkdtemp(join(tmpdir(), "teacss-output-metrics-"));
    await mkdir(join(temporaryRoot, "assets"));
    await writeFile(join(temporaryRoot, "assets", "app.css"), ".p\\:\\[1px\\],.p-\\[1px\\]{padding:1px}@media(min-width:1px){.x{display:block}}");
    await writeFile(join(temporaryRoot, "assets", "app.js"), 'document.body.dataset.ready="true";');

    const metrics = await collectOutputMetrics(temporaryRoot);

    expect(metrics.files.map(({ path }) => path)).toEqual(["assets/app.css", "assets/app.js"]);
    expect(metrics.byType.css.fileCount).toEqual(1);
    expect(metrics.byType.js.fileCount).toEqual(1);
    expect(metrics.byType.css.rawBytes).toEqual(75);
    expect(metrics.total.gzipBytes > 0).toEqual(true);
    expect(metrics.total.brotliBytes > 0).toEqual(true);
    expect(metrics.css.ruleCount).toEqual(2);
    expect(metrics.css.declarationCount).toEqual(2);
    expect(metrics.css.classSelectors).toEqual(["p-[1px]", "p:[1px]", "x"]);

    const compact = await collectOutputMetrics(temporaryRoot, { includeClassSelectors: false });
    expect(compact.css.classSelectors).toEqual(undefined);
    expect(compact.css.classSelectorCount).toEqual(3);
    expect(compact.css.classSelectorSha256.length).toEqual(64);
  });
});
