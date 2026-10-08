import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const before = process.argv[2];
const after = process.argv[3];
if (!before || !after) throw new Error("Pass before and after Storybook URLs");
const browser = await chromium.launch();
const report = {
  version: browser.version(),
  viewport: { width: 1280, height: 800 },
  method: "Three fresh browser contexts per build, local dev servers, sequential navigation; first CSS-applied padding sample; longest font-family reference; icon first preview and second selection. Mixed cached OS/network, no speedup claim.",
  samples: [],
};
try {
  for (const [label, base] of [
    ["before", before],
    ["after", after],
  ])
    for (let run = 0; run < 3; run++) {
      const context = await browser.newContext({ viewport: report.viewport, reducedMotion: "reduce" });
      const page = await context.newPage();
      const url = new URL("iframe.html", base);
      url.searchParams.set("id", "standard-spacing--padding");
      url.searchParams.set("viewMode", "story");
      let start = performance.now();
      await page.goto(url.href);
      await page
        .locator(label === "after" ? "[data-learning-target]" : "[data-padding-sample]")
        .first()
        .waitFor();
      const first = performance.now() - start;
      url.searchParams.set("id", "standard-fonts--font-family");
      await page.goto(url.href);
      await page.locator("#token-reference > summary, details[data-token-reference] > summary").first().waitFor();
      start = performance.now();
      await page.locator("#token-reference > summary, details[data-token-reference] > summary").first().click();
      await page.locator("[data-token]").first().waitFor();
      const reference = performance.now() - start;
      url.searchParams.set("id", "icons-lucide--lucide");
      start = performance.now();
      await page.goto(url.href);
      await page
        .locator(label === "after" ? "[data-icon-preview]" : "[data-icon-cell]")
        .first()
        .waitFor();
      const iconFirst = performance.now() - start;
      let switchTime = null;
      if (label === "after") {
        start = performance.now();
        await page.locator('[data-icon-cell="alarm-clock"]').click();
        await page.locator('[data-icon-preview="alarm-clock"]').waitFor();
        switchTime = performance.now() - start;
      }
      report.samples.push({ label, run, firstPaddingMs: first, fontReferenceMs: reference, iconFirstMs: iconFirst, iconSwitchMs: switchTime });
      await context.close();
    }
} finally {
  await browser.close();
}
mkdirSync(".cache/browser-checks", { recursive: true });
writeFileSync(".cache/browser-checks/performance.json", JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report.samples, null, 2));
