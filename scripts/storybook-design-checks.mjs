import assert from "node:assert/strict";

export async function checkDocumentationDesign(page, base) {
  const evidence = [];
  const failures = [];
  async function check(name, run) {
    try {
      await run();
      evidence.push(name);
    } catch (error) {
      failures.push(new Error(`${name}: ${error.message}`, { cause: error }));
    }
  }
  async function open(id, theme = "light", width = 1280) {
    await page.setViewportSize({ width, height: 900 });
    const url = new URL("iframe.html", base);
    url.search = new URLSearchParams({ id, viewMode: "story", globals: `theme:${theme};primary:lime;neutral:gray` }).toString();
    await page.goto(url.href, { waitUntil: "networkidle" });
    await page.locator("main").waitFor();
    await page.evaluate(() => document.fonts.ready);
  }
  const style = (locator) =>
    locator.evaluate((node) => {
      const s = getComputedStyle(node);
      return { font: s.fontFamily, size: s.fontSize, background: s.backgroundColor, color: s.color, border: s.borderTopColor, borderWidth: s.borderTopWidth, radius: s.borderTopLeftRadius, shadow: s.boxShadow, scale: s.scale, transition: s.transitionDuration };
    });
  const colors = () =>
    page.evaluate(() => {
      const probe = document.createElement("span");
      document.body.append(probe);
      const values = {};
      for (const role of ["neutral-100", "neutral-150", "neutral-200", "neutral-500", "neutral-600", "primary-900", "primary-950"]) {
        probe.style.color = `var(--color-${role})`;
        values[role] = getComputedStyle(probe).color;
      }
      probe.remove();
      return values;
    });
  for (const theme of ["light", "dark"]) {
    for (const width of [1280, 320]) {
      await open("concepts-introduce--introduce-story", theme, width);
      const primary = page.getByRole("link", { name: "Get started", exact: true });
      const secondary = page.getByRole("link", { name: "Read the syntax", exact: true });
      const card = page.getByRole("heading", { name: "Readable for humans", exact: true }).locator("..");
      const code = page.getByRole("region", { name: "Code example", exact: true }).first();
      const palette = await colors();
      await check(`${theme}/${width} guide text and code fonts`, async () => {
        for (const label of ["A predictable language for styles", "Codex skill", "Development packages"]) assert.match((await style(page.getByText(label, { exact: true }))).font, /Geist Sans/, label);
        assert.match((await style(code.getByRole("button", { name: "Copy code", exact: true }))).font, /Geist Sans/, "Copy action must not inherit code font");
        assert.match((await style(code.locator("code"))).font, /Geist Mono/, "Code keeps its machine-text face");
      });
      for (const surface of ["hairline", "layered"]) {
        await page.evaluate((surface) => {
          document.documentElement.dataset.cssSurface = surface;
        }, surface);
        await page.mouse.move(0, 0);
        await page.waitForFunction((node) => node.getAnimations().length === 0, await primary.elementHandle());
        await page.waitForFunction((node) => node.getAnimations().length === 0, await secondary.elementHandle());
        await check(`${theme}/${width}/${surface} guide materials`, async () => {
          const panel = await style(card);
          assert.equal(panel.borderWidth, "1px", "Guide card reserves its material border");
          assert.equal(panel.border, surface === "hairline" ? palette["neutral-500"] : "rgba(0, 0, 0, 0)");
          assert.equal(panel.background, palette["neutral-100"]);
          assert.equal(panel.radius, "8px");
          const source = await style(code);
          assert.equal(source.background, palette["neutral-150"], "Code uses the sunken fill");
          assert.equal(source.radius, "0px");
        });
        await check(`${theme}/${width}/${surface} introduction actions`, async () => {
          const normal = await style(primary);
          assert.equal(normal.background, palette["primary-900"], "Introduction uses the approved contrast step");
          assert.equal(normal.color, palette["neutral-100"]);
          assert.equal(normal.radius, "4px");
          const ordinary = await style(secondary);
          assert.equal(ordinary.background, surface === "hairline" ? "rgba(0, 0, 0, 0)" : palette["neutral-200"]);
          assert.equal(ordinary.border, surface === "hairline" ? palette["neutral-600"] : "rgba(0, 0, 0, 0)");
          await primary.hover();
          await page.waitForFunction((node) => node.getAnimations().length === 0, await primary.elementHandle());
          assert.equal((await style(primary)).background, palette["primary-950"]);
          await primary.evaluate((node) => node.addEventListener("click", (event) => event.preventDefault(), { once: true }));
          await page.mouse.down();
          try {
            const pressed = await style(primary);
            assert.equal(pressed.background, palette["primary-950"]);
            assert.equal(pressed.scale, "none");
            assert.equal(pressed.transition, "0s");
          } finally {
            await page.mouse.up();
            await page.mouse.move(0, 0);
          }
        });
      }
      await check(`${theme}/${width} guide fits viewport`, async () => {
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      });
    }
    await open("concepts-installation--installation", theme);
    const choice = page.getByRole("region", { name: "Development tool and Vite", exact: true });
    for (const surface of ["hairline", "layered"]) {
      await page.evaluate((surface) => {
        document.documentElement.dataset.cssSurface = surface;
      }, surface);
      await check(`${theme}/${surface} installation choice material`, async () => {
        const actual = await style(choice);
        assert.equal(actual.borderWidth, "1px");
        assert.equal(actual.border, surface === "hairline" ? (await colors())["neutral-500"] : "rgba(0, 0, 0, 0)");
      });
    }
    await open("official-components--sheet", theme);
    const trigger = page.getByRole("button", { name: "Open inline end sheet", exact: true });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "inline end sheet", exact: true });
    await check(`${theme} sheet material and backdrop`, async () => {
      assert.equal(await dialog.evaluate((node) => getComputedStyle(node, "::backdrop").backdropFilter), "none");
      const actual = await style(dialog);
      assert.match(actual.shadow, /rgba\((?:\d+, ){3}0\.[1-9]/, "Sheet retains a visible material shadow in either appearance");
      assert.equal(await dialog.evaluate((node) => getComputedStyle(node).borderLeftColor), theme === "dark" ? (await colors())["neutral-500"] : "rgba(0, 0, 0, 0)");
    });
    await page.keyboard.press("Escape");
    await page.waitForFunction((node) => node === document.activeElement, await trigger.elementHandle());
    assert.equal(await trigger.evaluate((node) => node === document.activeElement), true, "Sheet restores trigger focus");
    const motionTrigger = page.getByRole("button", { name: "Open motion-only panel", exact: true });
    await motionTrigger.click();
    await page.getByRole("dialog", { name: "Motion-only panel", exact: true }).waitFor();
    await page.keyboard.press("Escape");
    await page.waitForFunction((node) => node === document.activeElement, await motionTrigger.elementHandle());
  }
  await open("official-components--breadcrumb");
  await check("ordinary specimen caption uses prose", async () => {
    const caption = page.getByText("A hidden tail leaves no separator on the last visible item; a hidden middle item does not end the trail.", { exact: true });
    const actual = await style(caption);
    assert.match(actual.font, /Geist Sans/);
    assert.ok(Number.parseFloat(actual.size) >= 14, "Documentation prose is at least step 2x");
  });
  await open("official-components--sheet");
  await check("machine specimen caption retains mono and framed material", async () => {
    const caption = page.getByText("sheet · sheet--inline-end", { exact: true });
    assert.match((await style(caption)).font, /Geist Mono/);
    const frame = await style(caption.locator("../.."));
    assert.equal(frame.borderWidth, "1px");
    assert.equal(frame.border, (await colors())["neutral-500"]);
  });
  if (failures.length) throw new AggregateError(failures, failures.map((error) => error.message).join("\n"));
  return evidence;
}
