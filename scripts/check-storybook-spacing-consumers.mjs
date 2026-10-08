import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { learningCode } from "@teacss/storybooks/learning";
import { chromium, firefox, webkit } from "playwright";
import { spacingDefinition } from "../stories/standard/_learning/spacing.tsx";

const path = ".cache/browser-checks/spacing-consumers";
mkdirSync(path, { recursive: true });
const generator = await createGenerator({ presets: [presetStandard()] });
const fixtures = [];
for (const [name, property, args, token] of [
  ["padding", "padding", { scene: "all", value: 8 }, "p:8"],
  ["margin", "margin", { scene: "centering", centered: true }, "m-inline:auto"],
]) {
  const source = learningCode(spacingDefinition(property), args);
  const file = `${path}/${name}.tsx`;
  writeFileSync(file, `import {createRoot} from "react-dom/client"; createRoot(document.getElementById("root")).render(${source});`);
  const output = await Bun.build({ entrypoints: [file], target: "browser", format: "iife", minify: true });
  if (!output.success) throw new Error(output.logs.join("\n"));
  const js = await output.outputs[0].text();
  const { css } = await generator.generate(token);
  const html = `<!doctype html><html><head><style>${css}</style></head><body><div id="root"></div><script>${js.replaceAll("</script>", "<\\/script>")}</script></body></html>`;
  writeFileSync(`${path}/${name}.html`, html);
  fixtures.push({ name, html, token });
}
const evidence = [];
for (const [engine, type] of Object.entries({ chromium, firefox, webkit })) {
  const browser = await type.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    for (const fixture of fixtures) {
      await page.setContent(fixture.html);
      await page.locator(`[class="${fixture.token}"]`).waitFor();
      const value = await page.locator(`[class="${fixture.token}"]`).evaluate((el) => {
        const css = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        const p = el.parentElement.getBoundingClientRect();
        return { padding: css.padding, offset: r.x - p.x, right: p.right - r.right };
      });
      if (fixture.name === "padding") assert.equal(value.padding, "32px");
      else assert.ok(Math.abs(value.offset - value.right) < 1, "Consumer margin must be centered");
      evidence.push({ engine, version: browser.version(), fixture: fixture.name, status: "passed", value });
    }
  } finally {
    await browser.close();
  }
}
writeFileSync(".cache/browser-checks/spacing-consumers.json", JSON.stringify(evidence, null, 2) + "\n");
console.log(`Spacing consumers: ${evidence.length} real generated CSS checks passed.`);
