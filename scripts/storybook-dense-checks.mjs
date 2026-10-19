import assert from "node:assert/strict";

export async function checkDensePresentation(page, base) {
  const evidence = [];
  async function open(id, theme, width) {
    await page.setViewportSize({ width, height: 900 });
    const url = new URL("iframe.html", base);
    url.search = new URLSearchParams({ id, viewMode: "story", globals: `theme:${theme}` }).toString();
    await page.goto(url.href);
    await page.locator("main").waitFor();
    await page.waitForFunction((theme) => document.documentElement.getAttribute("data-css-appearance") === theme, theme);
  }
  for (const width of [1280, 320]) {
    await open("standard-spacing--inset", "light", width);
    await page.locator("#token-reference > summary").click();
    const token = page.getByRole("button", { name: "i-l:-8x", exact: true });
    const details = page.locator("[data-selected-token]");
    await token.hover();
    assert.equal(await details.count(), 0, "Hover only previews a token");
    await token.focus();
    assert.equal(await details.count(), 0, "Focus only previews a token");
    for (const activation of ["Enter", "Space", "click"]) {
      if (activation !== "click") await token.press(activation);
      else await token.click();
      await details.waitFor();
      await page.waitForFunction(() => document.querySelector("[data-selected-token] h3") === document.activeElement);
      if (activation === "Enter") {
        await token.focus();
        assert.equal(await token.evaluate((element) => element === document.activeElement), true, "Passive focus does not refocus open details");
        await token.press("Enter");
        await page.waitForFunction(() => document.querySelector("[data-selected-token] h3") === document.activeElement);
      }
      const bounds = await details.evaluate((element) => element.getBoundingClientRect().toJSON());
      assert.ok(bounds.top >= -1 && bounds.top < 900, `${activation} reveals details at ${width}: ${bounds.top}`);
      if (activation === "Enter") await page.screenshot({ path: `.cache/browser-checks/token-details-${width}.png` });
      await page.keyboard.press("Tab");
      assert.equal(await page.getByRole("button", { name: "Close details", exact: true }).evaluate((element) => element === document.activeElement), true);
      await page.keyboard.press("Tab");
      assert.equal(await page.getByRole("button", { name: "Copy class", exact: true }).evaluate((element) => element === document.activeElement), true);
      await page.getByRole("button", { name: "Close details", exact: true }).click();
      assert.equal(await token.evaluate((element) => element === document.activeElement), true, "Close restores the activating token");
      evidence.push({ kind: "token-details-navigation", width, activation, top: bounds.top });
    }
    await token.click();
    const search = page.locator("#token-reference input[type=search]");
    await search.fill("i:-9x");
    await page.getByRole("button", { name: "Close details", exact: true }).click();
    assert.equal(await search.evaluate((element) => element === document.activeElement), true, "Close returns to search when the token was filtered out");
    await page.getByRole("button", { name: "i:-9x", exact: true }).click();
    await page.getByRole("button", { name: "Apply to example", exact: true }).click();
    await page.waitForFunction(() => getComputedStyle(document.querySelector("[data-learning-target]")).top === "-64px");
    assert.equal(await page.locator("[data-learning-workbench] h2").evaluate((element) => element === document.activeElement), true);
  }
  for (const theme of ["light", "dark"]) {
    for (const width of [1280, 390, 320]) {
      await open("standard-spacing--inset", theme, width);
      const select = page.getByRole("combobox", { name: "Example value", exact: true });
      const options = await select.locator("option").evaluateAll((nodes) => nodes.map((node) => ({ value: node.value, token: node.textContent })));
      assert.equal(options.length, 8);
      for (const dir of ["ltr", "rtl"]) {
        await page.locator("[data-learning-workbench]").evaluate((element, dir) => {
          element.dir = dir;
        }, dir);
        const positions = [];
        for (const option of options) {
          await select.selectOption(option.value);
          await page.waitForFunction((token) => document.querySelector("[data-learning-target]").className.split(" ").includes(token), option.token);
          const bounds = await page
            .locator("[data-learning-target]")
            .first()
            .evaluate((element) => {
              const rect = element.getBoundingClientRect();
              const parent = element.parentElement.getBoundingClientRect();
              return { position: getComputedStyle(element).position, top: getComputedStyle(element).top, left: rect.left, right: rect.right, x: rect.x - parent.x, y: rect.y - parent.y };
            });
          assert.equal(bounds.position, "absolute");
          assert.ok(bounds.left >= 0 && bounds.right <= width + 1, `${option.token} visible at ${width}`);
          if (option.token === "i:-9x") assert.equal(bounds.top, "-64px");
          positions.push({ token: option.token, ...bounds });
        }
        assert.notEqual(positions[0].x, positions[1].x);
        assert.notEqual(positions[0].y, positions[1].y);
        await page.getByRole("button", { name: "Reset example", exact: true }).click();
        await page.waitForFunction((value) => document.querySelector("[data-learning-select] select").value === value, options[0].value);
        const geometry = await select.evaluate((element) => ({ height: element.getBoundingClientRect().height, radius: getComputedStyle(element).borderRadius }));
        assert.equal(geometry.height, width < 768 ? 36 : 32);
        assert.equal(geometry.radius, "4px");
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
        evidence.push({ kind: "inset", theme, width, dir, positions, geometry });
      }
      await page.evaluate(() =>
        Object.defineProperty(navigator, "clipboard", {
          configurable: true,
          value: {
            writeText: (value) => {
              window.denseCopy = value;
              return Promise.resolve();
            },
          },
        }),
      );
      await page.locator("[data-learning-code]").getByRole("button", { name: "Copy code", exact: true }).click();
      await page.waitForFunction(() => window.denseCopy?.includes("pos:absolute"));
      assert.match(await page.evaluate(() => window.denseCopy), /pos:relative/);
      await page.getByRole("tab", { name: "Generated CSS", exact: true }).click();
      await page.getByRole("button", { name: "View code", exact: true }).first().click();
      await page.waitForFunction(() => document.querySelector("[data-learning-code] pre").textContent.includes("position:absolute"));
      assert.match(await page.locator("[data-learning-code] pre").textContent(), /position:relative/);
      const listing = page.locator('[data-learning-code] [aria-label="Code listing"]');
      await page.locator("[data-learning-code]").getByRole("button", { name: "Copy code", exact: true }).focus();
      await page.keyboard.press("Tab");
      assert.equal(await listing.evaluate((element) => element === document.activeElement), true);
      const readingFocus = await listing.evaluate(contrast);
      assert.deepEqual(readingFocus.rgb, readingFocus.expectedRgb);
      assert.ok(readingFocus.ratio >= 3);
      assert.equal(readingFocus.style, "solid");
      await page.keyboard.press("PageDown");
      assert.equal(await listing.evaluate((element) => element === document.activeElement), true);
      evidence.push({ kind: "code-reading-focus", theme, width, ...readingFocus });
      const headings = await page.locator("main h1, main [data-doc-heading]").evaluateAll((nodes) => nodes.slice(0, 2).map((element) => ({ font: getComputedStyle(element).fontSize, line: getComputedStyle(element).lineHeight })));
      assert.deepEqual(headings, [
        { font: "24px", line: "30px" },
        { font: "16px", line: "24px" },
      ]);
    }
    await open("concepts-report--report", theme, 320);
    const region = page.getByRole("region", { name: "Asset details", exact: true });
    await page.locator("main").focus();
    let reached = false;
    for (let index = 0; index < 80; index++) {
      await page.keyboard.press("Tab");
      if (await region.evaluate((element) => element === document.activeElement)) {
        reached = true;
        break;
      }
    }
    assert.equal(reached, true, "Report table is reachable with Tab");
    const focus = await region.evaluate(contrast);
    assert.ok(focus.ratio >= 3, `Report focus contrast ${focus.ratio}`);
    assert.notEqual(focus.style, "none");
    assert.deepEqual(focus.rgb, focus.expectedRgb);
    await page.keyboard.down("ArrowRight");
    await page.waitForTimeout(150);
    await page.keyboard.up("ArrowRight");
    await page.waitForFunction(() => document.querySelector('[aria-label="Asset details"]').scrollLeft > 0);
    evidence.push({ kind: "report-keyboard", theme, focus, scrollLeft: await region.evaluate((element) => element.scrollLeft) });
    for (const id of ["concepts-report--report", "concepts-density--density"]) {
      await open(id, theme, 1280);
      const annotations = page.locator(id.includes("report") ? "article footer" : "p.label-1x").filter({ hasText: /教学示例|Rows are|The primary action|Soft badges:/ });
      assert.equal(await annotations.count(), id.includes("report") ? 1 : 3);
      for (const annotation of await annotations.all()) {
        const sample = await annotation.evaluate((element) => ({ text: element.textContent, color: getComputedStyle(element).color }));
        const value = await annotation.evaluate(contrast, "text");
        assert.ok(value.ratio >= 4.5, `${sample.text}: ${value.ratio}`);
        evidence.push({ kind: "annotation", theme, id, ...sample, ...value });
      }
    }
    for (const width of [1280, 320]) {
      await open("standard-spacing--padding", theme, width);
      await page.locator("#token-reference > summary").click();
      const token = page.getByRole("button", { name: "p:1x", exact: true }).first();
      await token.focus();
      await page.keyboard.press("Tab");
      await page.keyboard.press("Shift+Tab");
      const tip = token.locator(".rg-card");
      await tip.waitFor({ state: "visible" });
      const focus = await token.evaluate(contrast);
      assert.ok(focus.ratio >= 3);
      assert.notEqual(focus.style, "none");
      assert.deepEqual(focus.rgb, focus.expectedRgb);
      const tooltip = await tip.evaluate((element) => ({ text: element.textContent, font: getComputedStyle(element).fontSize, line: getComputedStyle(element).lineHeight, rect: element.getBoundingClientRect().toJSON() }));
      assert.match(tooltip.text, /padding/);
      assert.equal(tooltip.font, "14px");
      assert.equal(tooltip.line, "20px");
      assert.ok(tooltip.rect.left >= 0 && tooltip.rect.right <= width + 1);
      await page.keyboard.press("Escape");
      assert.equal(await tip.isVisible(), false);
      evidence.push({ kind: "token", theme, width, focus, tooltip });
      await token.click();
      const declarations = page.locator("[data-selected-token] pre");
      await page.getByRole("button", { name: "Copy declarations", exact: true }).focus();
      await page.keyboard.press("Tab");
      assert.equal(await declarations.evaluate((element) => element === document.activeElement), true);
      assert.equal(tooltip.text.slice(tooltip.text.indexOf("{") + 1, tooltip.text.lastIndexOf("}")).replace(/\s/g, ""), (await declarations.textContent()).replace(/\s/g, ""), "Tooltip exposes the complete selected declarations");
      const declarationFocus = await declarations.evaluate(contrast);
      assert.deepEqual(declarationFocus.rgb, declarationFocus.expectedRgb);
      assert.ok(declarationFocus.ratio >= 3);
      assert.equal(declarationFocus.style, "solid");
      evidence.push({ kind: "declarations-focus", theme, width, ...declarationFocus });
      await open("standard-spacing--padding", theme, width);
      const skip = page.getByRole("link", { name: "Skip to content", exact: true });
      await skip.focus();
      await page.keyboard.press("Enter");
      assert.equal(await page.locator("main").evaluate((element) => element === document.activeElement), true);
      const outline = page.locator("summary").filter({ hasText: /^On this page$/ });
      await outline.focus();
      await page.keyboard.press("Enter");
      const summaryId = await page.locator("#token-reference > summary").getAttribute("id");
      const link = page.getByRole("navigation", { name: "Page sections", exact: true }).locator(`a[href="#${summaryId}"]`);
      await link.focus();
      await page.keyboard.press("Enter");
      assert.equal(await page.locator("#token-reference > summary").evaluate((element) => element === document.activeElement), true);
    }
  }
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await open("standard-spacing--padding", "light", 320);
  await page.locator("#token-reference > summary").click();
  const forcedToken = page.getByRole("button", { name: "p:1x", exact: true }).first();
  await forcedToken.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  const forced = await forcedToken.evaluate((element) => ({ outline: getComputedStyle(element).outlineStyle, width: getComputedStyle(element).outlineWidth, reduced: matchMedia("(prefers-reduced-motion: reduce)").matches, forced: matchMedia("(forced-colors: active)").matches }));
  assert.notEqual(forced.outline, "none");
  assert.notEqual(forced.width, "0px");
  assert.equal(forced.reduced, true);
  assert.equal(forced.forced, true);
  evidence.push({ kind: "forced-colors", ...forced });
  await page.emulateMedia({ forcedColors: "none", reducedMotion: "no-preference" });
  for (const width of [1280, 320]) {
    await open("icons-lucide--lucide", "light", width);
    const search = page.getByRole("searchbox");
    await search.fill("arrow");
    const cell = page.locator("[data-icon-cell]").first();
    const selected = await cell.getAttribute("data-icon-cell");
    await cell.click();
    await page.locator(`[data-icon-preview="${selected}"]`).waitFor();
    for (const name of ["Copy class", "Share example"]) {
      const geometry = await page.getByRole("button", { name, exact: true }).evaluate((element) => ({ height: element.getBoundingClientRect().height, radius: getComputedStyle(element).borderRadius }));
      assert.equal(geometry.height, width < 768 ? 36 : 32);
      assert.equal(geometry.radius, "4px");
      evidence.push({ kind: "icon-controls", width, name, geometry });
    }
  }
  return evidence;
}

function contrast(element, kind) {
  let backing = kind === "text" ? element : element.parentElement;
  while (backing && getComputedStyle(backing).backgroundColor === "rgba(0, 0, 0, 0)") backing = backing.parentElement;
  const style = getComputedStyle(element);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d");
  const rgb = (color) => {
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
    return [...context.getImageData(0, 0, 1, 1).data];
  };
  const luminance = (color) => {
    return rgb(color)
      .slice(0, 3)
      .map((value) => value / 255)
      .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
      .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
  };
  const foreground = kind === "text" ? style.color : style.outlineColor;
  const background = getComputedStyle(backing).backgroundColor;
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return { foreground, background, rgb: rgb(foreground), expectedRgb: rgb(style.getPropertyValue("--color-focused-900").trim()), style: style.outlineStyle, ratio: (values[0] + 0.05) / (values[1] + 0.05) };
}
