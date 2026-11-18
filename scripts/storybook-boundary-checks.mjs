import assert from "node:assert/strict";

export async function checkComponentBoundaries(page, base) {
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
  async function open(id, theme, width) {
    await page.setViewportSize({ width, height: 950 });
    const url = new URL("iframe.html", base);
    url.search = new URLSearchParams({ id, viewMode: "story", globals: `theme:${theme};neutral:slate` }).toString();
    await page.goto(url.href, { waitUntil: "networkidle" });
    await page.locator(`html[data-css-appearance="${theme}"][data-css-neutral="slate"]`).waitFor({ state: "attached" });
    await page.locator("main").waitFor();
    await page.evaluate(() => document.fonts.ready);
  }
  async function footerContour(panel) {
    await panel.scrollIntoViewIfNeeded();
    return panel.evaluate((node) => {
      const frame = node.closest(".material-surface");
      const outer = getComputedStyle(frame);
      const rect = node.getBoundingClientRect();
      const corners = [rect.left + 1, rect.right - 1].map((x) => {
        const hit = document.elementFromPoint(x, rect.bottom - 1);
        return hit !== node && !node.contains(hit);
      });
      return { corners, outerRadius: Number.parseFloat(outer.borderBottomLeftRadius), overflow: outer.overflow, bottom: rect.bottom, frameBottom: frame.getBoundingClientRect().bottom - Number.parseFloat(outer.borderBottomWidth) };
    });
  }
  for (const theme of ["light", "dark"]) {
    for (const width of [1280, 320]) {
      await open("official-components--breadcrumb", theme, width);
      const workbench = page.locator("[data-learning-workbench]");
      const panel = workbench.locator("[data-code-presentation]");
      const usage = workbench.getByRole("tab", { name: "Usage code", exact: true });
      const disclosure = workbench.locator("[data-code-disclosure]");
      for (const surface of ["hairline", "layered"]) {
        await page.evaluate((surface) => {
          document.documentElement.dataset.cssSurface = surface;
        }, surface);
        for (const dir of ["ltr", "rtl"]) {
          await workbench.evaluate((node, dir) => {
            node.dir = dir;
          }, dir);
          const label = `${theme}/${width}/${surface}/${dir}`;
          await check(`${label} Official code shows usage only`, async () => {
            const before = await usage.evaluate((node) => {
              const s = getComputedStyle(node);
              return { shadow: s.boxShadow, radius: s.borderTopLeftRadius };
            });
            assert.equal(before.shadow, "none", "Rounded selection must not also draw a bottom inset line");
            assert.equal(before.radius, "4px");
            assert.equal(await workbench.getByRole("tab").count(), 1, "Official pages show no generated CSS");
            assert.equal(await usage.getAttribute("aria-selected"), "true");
          });
          for (const expanded of [false, true]) {
            if ((await disclosure.getAttribute("aria-expanded")) !== String(expanded)) await disclosure.click();
            await check(`${label}/${expanded ? "expanded" : "collapsed"} footer follows outer corners`, async () => {
              const contour = await footerContour(panel);
              assert.equal(contour.outerRadius, 8);
              assert.deepEqual(contour.corners, [true, true], "Code background may not paint into either outer rounded corner");
              assert.ok(Math.abs(contour.bottom - contour.frameBottom) <= 1, "Footer meets the enclosing frame without an extra seam");
              assert.equal(contour.overflow, "visible", "Preview overflow stays available outside the code footer");
              await usage.focus();
              await page.keyboard.press("Tab");
              const focus = await page.evaluate(() => {
                const node = document.activeElement;
                const s = getComputedStyle(node);
                return { width: Number.parseFloat(s.outlineWidth), offset: Number.parseFloat(s.outlineOffset), visible: node.matches(":focus-visible") };
              });
              assert.ok(focus.visible && focus.width >= 2 && focus.offset <= -focus.width, "Footer keyboard focus must stay inside the clipped surface");
            });
          }
        }
      }
      await check(`${theme}/${width} inset preview owns a surface radius`, async () => {
        assert.equal(await workbench.locator("[data-learning-preview]").evaluate((node) => getComputedStyle(node).borderTopLeftRadius), "8px");
      });
      await check(`${theme}/${width} framed specimens constrain code background`, async () => {
        const panels = page.locator('[data-code-presentation="default"]');
        assert.ok(await panels.count());
        for (let i = 0; i < (await panels.count()); i++) {
          assert.deepEqual((await footerContour(panels.nth(i))).corners, [true, true]);
        }
      });
      await open("official-components--tabs", theme, width);
      await check(`${theme}/${width} Official example selection keeps uniform borders`, async () => {
        const tablist = page.getByRole("tablist", { name: "Workspace sections", exact: true });
        const selected = tablist.locator('[aria-selected="true"]');
        const edges = () =>
          tablist.getByRole("tab").evaluateAll((nodes) =>
            nodes.map((node) => {
              const s = getComputedStyle(node);
              return [s.borderTopWidth, s.borderRightWidth, s.borderBottomWidth, s.borderLeftWidth, node.getBoundingClientRect().height];
            }),
          );
        const before = await edges();
        for (const row of before) assert.deepEqual(row.slice(0, 4), ["1px", "1px", "1px", "1px"]);
        await selected.press("ArrowRight");
        assert.deepEqual(await edges(), before, "Selection cannot change tab row geometry");
      });
    }
  }
  for (const theme of ["light", "dark"]) {
    await open("standard-spacing--padding", theme, 1280);
    const workbench = page.locator("[data-learning-workbench]");
    const usage = workbench.getByRole("tab", { name: "Usage code", exact: true });
    const css = workbench.getByRole("tab", { name: "Generated CSS", exact: true });
    for (const dir of ["ltr", "rtl"]) {
      await workbench.evaluate((node, dir) => {
        node.dir = dir;
      }, dir);
      await check(`${theme}/${dir} code selection has stable control edges`, async () => {
        const before = await usage.evaluate((node) => {
          const s = getComputedStyle(node);
          return { height: node.getBoundingClientRect().height, weight: s.fontWeight };
        });
        await usage.press(dir === "rtl" ? "ArrowLeft" : "ArrowRight");
        assert.equal(await css.getAttribute("aria-selected"), "true");
        assert.equal(await css.evaluate((node) => node === document.activeElement), true);
        assert.equal(await usage.evaluate((node) => node.getBoundingClientRect().height), before.height);
        assert.ok(Number(before.weight) > Number(await usage.evaluate((node) => getComputedStyle(node).fontWeight)), "Selection remains identifiable without hue");
        await css.press("Home");
      });
    }
  }
  await page.emulateMedia({ forcedColors: "active" });
  await open("standard-spacing--padding", "light", 1280);
  const forcedColors = await page.evaluate(() => matchMedia("(forced-colors: active)").matches);
  if (forcedColors)
    await check("forced-colors preserves code selection and keyboard focus", async () => {
      const usage = page.getByRole("tab", { name: "Usage code", exact: true });
      await usage.press("ArrowRight");
      const css = page.getByRole("tab", { name: "Generated CSS", exact: true });
      const state = await css.evaluate((node) => {
        const s = getComputedStyle(node);
        return { selected: node.getAttribute("aria-selected"), border: s.borderTopColor, width: s.borderTopWidth, focused: node.matches(":focus-visible"), outline: s.outlineStyle };
      });
      assert.equal(state.selected, "true");
      assert.notEqual(state.border, "rgba(0, 0, 0, 0)");
      assert.equal(state.width, "1px");
      assert.ok(state.focused && state.outline !== "none");
    });
  else evidence.push("forced-colors unavailable in this engine; native capability recorded");
  await page.emulateMedia({ forcedColors: "none" });
  if (failures.length) throw new AggregateError(failures, failures.map((error) => error.message).join("\n"));
  return evidence;
}
