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
    await page.locator(`html[data-css-appearance="${theme}"][data-css-primary="lime"][data-css-neutral="gray"]`).waitFor({ state: "attached" });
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
          assert.equal(source.radius, "8px", "Standalone code is a surface, not a joined band");
          assert.equal(source.border, "rgba(0, 0, 0, 0)", "Standalone code must not inherit the workbench separator");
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

export async function checkStorybookChrome(page, base) {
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
  for (const theme of ["light", "dark"]) {
    await page.setViewportSize({ width: 1280, height: 900 });
    const manager = new URL(base);
    manager.search = new URLSearchParams({ path: "/story/standard-bases--variable", globals: `theme:${theme};primary:ink;neutral:gray` }).toString();
    await page.goto(manager.href, { waitUntil: "networkidle" });
    const frame = page.frameLocator("#storybook-preview-iframe");
    await frame.getByRole("heading", { name: "variable", exact: true }).waitFor();
    await page.locator(`html[data-css-appearance="${theme}"]`).waitFor({ state: "attached" });
    await check(`${theme} manager type and machine metadata`, async () => {
      const samples = await page
        .locator('#storybook-explorer-searchfield, [data-testid="sb-preview-toolbar"] button, .sidebar-item a[rel="canonical"], [data-action="collapse-root"] span')
        .evaluateAll((nodes) => nodes.filter((node) => node.getBoundingClientRect().width > 0).map((node) => ({ text: node.textContent, size: getComputedStyle(node).fontSize, font: getComputedStyle(node).fontFamily })));
      assert.ok(samples.length > 5, "Navigation typography check has rendered controls");
      for (const sample of samples) {
        assert.ok(["12px", "14px", "16px"].includes(sample.size), `${sample.text || "Search"}: ${sample.size} is outside the label scale`);
        assert.match(sample.font, /Geist Sans/);
      }
      const icons = await page
        .locator(".sidebar-item svg")
        .evaluateAll((nodes) =>
          nodes
            .filter((node) => node.getBoundingClientRect().width > 0)
            .map((node) => ({ icon: getComputedStyle(node).color, row: node.closest(".sidebar-item").dataset.selected === "true" ? getComputedStyle(node.closest(".sidebar-item")).color : getComputedStyle(document.documentElement).getPropertyValue("--teacss-manager-focus").trim() })),
        );
      assert.ok(icons.length > 0);
      for (const icon of icons) assert.equal(icon.icon, icon.row.startsWith("#") ? (theme === "light" ? "rgb(100, 100, 100)" : "rgb(180, 180, 180)") : icon.row, "Navigation icons use neutral colors");
      const version = await page.locator('#storybook-sidebar-region a[title^="TeaCSS"]').evaluate((node) => ({ font: getComputedStyle(node, "::after").fontFamily, size: getComputedStyle(node, "::after").fontSize }));
      assert.match(version.font, /Geist Mono/);
      assert.equal(version.size, "12px");
      const toolbarAction = page.getByRole("button", { name: "Go to TeaCSS introduction", exact: true });
      await toolbarAction.hover();
      const hover = await toolbarAction.evaluate((node) => ({ background: getComputedStyle(node).backgroundColor, transition: getComputedStyle(node).transitionDuration }));
      assert.equal(hover.background, theme === "light" ? "rgb(240, 240, 240)" : "rgb(42, 42, 42)");
      assert.equal(hover.transition, "0s");
      await page.mouse.move(0, 0);
    });
    await check(`${theme} manager docked materials`, async () => {
      const backgrounds = await page.locator('#storybook-sidebar-region, [role="toolbar"]').evaluateAll((nodes) =>
        nodes.map((node) => {
          let current = node;
          while (current && getComputedStyle(current).backgroundColor === "rgba(0, 0, 0, 0)") current = current.parentElement;
          return current ? getComputedStyle(current).backgroundColor : null;
        }),
      );
      assert.ok(backgrounds.length >= 2);
      for (const background of backgrounds) assert.equal(background, theme === "light" ? "rgb(249, 249, 249)" : "rgb(25, 25, 25)", "Docked navigation and tools use the sunken step");
    });
    await check(`${theme} preview reading hierarchy and toolbar`, async () => {
      assert.equal(await frame.getByRole("heading", { name: "variable", exact: true }).evaluate((node) => getComputedStyle(node).fontSize), "24px");
      const actions = frame.locator("[data-learning-actions] button");
      const states = await actions.evaluateAll((nodes) =>
        nodes.map((node) => {
          const s = getComputedStyle(node);
          return { background: s.backgroundColor, border: s.borderTopColor, font: s.fontFamily, scale: s.scale };
        }),
      );
      assert.equal(states.length, 2);
      for (const state of states) {
        assert.equal(state.background, "rgba(0, 0, 0, 0)");
        assert.equal(state.border, "rgba(0, 0, 0, 0)");
        assert.match(state.font, /Geist Sans/);
        assert.equal(state.scale, "none");
      }
      await actions.first().hover();
      await page.mouse.down();
      try {
        assert.equal(await actions.first().evaluate((node) => getComputedStyle(node).transitionDuration), "0s");
      } finally {
        await page.mouse.up();
        await page.mouse.move(0, 0);
      }
    });
    await check(`${theme} variable overview describes the language accurately`, async () => {
      const main = await frame.locator("main").innerText();
      assert.doesNotMatch(main, /Recommended default surface|CSS mapping:|Utility prefixes|Value groups|Complete list of variable definitions/);
      assert.match(main, /\$name:value/);
      assert.match(main, /\$name/);
      assert.equal(await frame.locator('[data-vocab-page="variable"]').evaluate((node) => node.hidden && node.parentElement.tagName === "SECTION"), true, "Empty overview leaves no visible wrapper or extra grid row");
    });
    await check(`${theme} variable definitions reach a visible consumer`, async () => {
      const choices = frame.getByRole("combobox", { name: "Example value", exact: true });
      for (const token of ["$gap:1rem", "$brand:$color-primary-900", "$x:$gap"]) {
        await choices.selectOption({ label: token });
        const variable = `--${token.slice(1, token.indexOf(":"))}`;
        await frame.locator("[data-learning-measurement] dt").filter({ hasText: variable }).waitFor();
        const propagation = await frame.locator("[data-learning-target]").evaluate((target, variable) => {
          const value = getComputedStyle(target).getPropertyValue(variable).trim();
          const consumer = [...target.querySelectorAll("*")].find((node) => node.getBoundingClientRect().width > 0 && [...node.classList].some((name) => name.includes(`:$${variable.slice(2)}`)));
          return {
            value,
            consumer: consumer
              ? {
                  className: consumer.className,
                  value: getComputedStyle(consumer).getPropertyValue(variable).trim(),
                  width: consumer.getBoundingClientRect().width,
                  height: consumer.getBoundingClientRect().height,
                  padding: getComputedStyle(consumer).padding,
                  background: getComputedStyle(consumer).backgroundColor,
                  markerInset: consumer.firstElementChild.getBoundingClientRect().left - consumer.getBoundingClientRect().left,
                }
              : null,
          };
        }, variable);
        assert.notEqual(propagation.value, "", `${token}: selected declaration is measured`);
        assert.ok(propagation.consumer, `${token}: a visible child consumes the declared variable`);
        assert.equal(propagation.consumer.value, propagation.value);
        assert.ok(propagation.consumer.width > 0 && propagation.consumer.height > 0);
        const resolved = await frame.locator("html").evaluate((node, variable) => {
          const probe = document.createElement("span");
          probe.style.color = "var(--color-primary-900)";
          node.append(probe);
          const result = variable === "--brand" ? getComputedStyle(probe).color : `${Number.parseFloat(getComputedStyle(node).fontSize)}px`;
          probe.remove();
          return result;
        }, variable);
        if (variable === "--brand") assert.equal(propagation.consumer.background, resolved);
        else if (variable === "--x") assert.equal(`${propagation.consumer.width}px`, resolved);
        else {
          assert.equal(propagation.consumer.padding, resolved);
          assert.equal(`${propagation.consumer.markerInset}px`, resolved);
        }
      }
    });
    await check(`${theme} variable consumers show the inherited value`, async () => {
      const choices = frame.getByRole("combobox", { name: "Example value", exact: true });
      for (const [token, property] of [
        ["m:$gap", "margin"],
        ["p:$gap", "padding"],
        ["w:$gap", "width"],
      ]) {
        await choices.selectOption({ label: token });
        const measurement = frame.locator("[data-learning-measurement] dl > div").filter({ has: frame.locator("dt").getByText(property, { exact: true }) });
        await measurement.waitFor();
        const actual = await frame.locator("[data-learning-target]").evaluate((node, property) => ({ value: getComputedStyle(node).getPropertyValue(property), variable: getComputedStyle(node).getPropertyValue("--gap").trim() }), property);
        assert.notEqual(actual.variable, "");
        assert.equal(actual.value, await frame.locator("html").evaluate((node) => getComputedStyle(node).fontSize), `${token} resolves the inherited 1rem value`);
        assert.equal(await measurement.locator("dd").innerText(), actual.value);
      }
      await frame.locator("[data-code-disclosure]").click();
      const listing = frame.locator('[data-code-presentation="learning"] [aria-label="Code listing"]');
      const code = await listing.locator("pre").evaluate((node) => ({ font: getComputedStyle(node).fontFamily, ligatures: getComputedStyle(node).fontVariantLigatures, transition: getComputedStyle(node.parentElement).transitionDuration }));
      assert.match(code.font, /Geist Mono/);
      assert.equal(code.ligatures, "none");
      assert.equal(code.transition, "0s", "Code disclosure does not animate its height");
      assert.doesNotMatch(await listing.innerText(), /data-learning-/);
    });
    await check(`${theme} reference typography and surfaces`, async () => {
      const reference = frame.locator("details[data-token-reference]");
      await reference.locator("summary").click();
      const token = reference.getByRole("button", { name: "$gap:1rem", exact: true });
      await token.click();
      const details = frame.getByRole("region", { name: "Selected token details", exact: true });
      const styles = await details.evaluate((node) => {
        const panel = getComputedStyle(node);
        const heading = getComputedStyle(node.querySelector("h3"));
        const code = getComputedStyle(node.querySelector("pre code"));
        return { border: panel.borderTopWidth, radius: panel.borderTopLeftRadius, heading: heading.fontFamily, size: heading.fontSize, code: code.fontFamily, ligatures: code.fontVariantLigatures };
      });
      assert.equal(styles.border, "1px");
      assert.equal(styles.radius, "8px");
      assert.match(styles.heading, /Geist Sans/);
      assert.ok(Number.parseFloat(styles.size) >= 16);
      assert.match(styles.code, /Geist Mono/);
      assert.equal(styles.ligatures, "none");
      await details.getByRole("button", { name: "Close details", exact: true }).click();
      assert.equal(await token.evaluate((node) => document.activeElement === node), true);
    });
  }
  if (failures.length) throw new AggregateError(failures, failures.map((error) => error.message).join("\n"));
  return evidence;
}

export async function checkReviewRegressions(page, base) {
  const evidence = [];
  const failures = [];
  const check = async (name, run) => {
    try {
      await run();
      evidence.push(name);
    } catch (error) {
      failures.push(new Error(`${name}: ${error.message}`, { cause: error }));
    }
  };
  const open = async (id, theme, manager = false) => {
    const url = new URL(manager ? "/" : "iframe.html", base);
    url.search = new URLSearchParams({ ...(manager ? { path: `/story/${id}` } : { id, viewMode: "story" }), globals: `theme:${theme};primary:ink;neutral:gray` });
    await page.goto(url.href, { waitUntil: "networkidle" });
    await page.locator(`html[data-css-appearance="${theme}"]`).waitFor({ state: "attached" });
    if (!manager) await page.locator('html[data-css-primary="ink"][data-css-neutral="gray"]').waitFor({ state: "attached" });
    await page.evaluate(() => document.fonts.ready);
  };
  const style = (node) => {
    const s = getComputedStyle(node);
    return { background: s.backgroundColor, color: s.color, border: s.borderColor, weight: s.fontWeight, shadow: s.boxShadow, decoration: s.textDecorationLine, borderWidth: s.borderWidth };
  };
  for (const theme of ["light", "dark"]) {
    await open("concepts-palette--palette", theme);
    await check(`${theme} palette typography`, async () => {
      const status = page.getByRole("region", { name: "palette matrix", exact: true }).getByRole("status");
      for (const node of [status, page.locator('[data-palette-roles="primary"]')]) {
        const actual = await node.evaluate((el) => ({ font: getComputedStyle(el).fontFamily, size: getComputedStyle(el).fontSize }));
        assert.match(actual.font, /Geist Sans/);
        assert.equal(actual.size, "14px");
      }
      const labels = await page
        .getByRole("region", { name: "palette matrix", exact: true })
        .locator("div")
        .evaluateAll((nodes) => nodes.filter((node) => node.children.length === 0 && node.textContent.trim()).map((node) => ({ text: node.textContent, size: Number.parseFloat(getComputedStyle(node).fontSize) })));
      assert.ok(labels.length > 12);
      assert.deepEqual(
        labels.filter(({ size }) => size < 12 || size === 13),
        [],
        "Palette labels use supported readable type steps",
      );
      assert.equal(await page.locator("[data-token]").count(), 384, "All 32 families and 12 steps remain available");
    });
    await check(`${theme} palette action guidance`, async () => {
      const table = page.locator('[data-palette-roles="primary"]');
      const solid = table.getByRole("row").filter({ has: page.getByRole("cell", { name: "800", exact: true }) });
      assert.doesNotMatch(await solid.innerText(), /primary button/i, "Raw 800 palette capability is not the approved button recipe");
      assert.match(await page.locator("main").innerText(), /primary-900/, "The approved primary action step is documented");
    });
    await open("icons-lucide--lucide", theme);
    await check(`${theme} icon code selection`, async () => {
      const details = page.getByRole("region", { name: "Selected icon", exact: true });
      const usage = details.getByRole("button", { name: "Usage code", exact: true });
      const css = details.getByRole("button", { name: "Generated CSS", exact: true });
      for (const [selected, other, pattern] of [
        [usage, css, /className=/],
        [css, usage, /mask/],
        [usage, css, /className=/],
      ]) {
        await selected.click();
        await page.mouse.move(0, 0);
        await page.waitForFunction((node) => node.getAnimations().length === 0, await selected.elementHandle());
        assert.equal(await selected.getAttribute("aria-pressed"), "true");
        assert.equal(await other.getAttribute("aria-pressed"), "false");
        assert.notDeepEqual(await selected.evaluate(style), await other.evaluate(style), "Selected code mode remains visually distinct without hover");
        await details.getByRole("region", { name: "Code listing", exact: true }).waitFor();
        assert.match(await details.getByRole("region", { name: "Code listing", exact: true }).innerText(), pattern);
      }
    });
    await open("standard-bases--theme", theme);
    await check(`${theme} theme primary action example`, async () => {
      for (const mode of ["light", "dark"]) {
        const frame = page.frameLocator(`iframe[title="${mode} theme preview"]`);
        const button = frame.getByRole("button", { name: "Save changes", exact: true });
        const actual = await button.evaluate((el) => {
          const probe = el.ownerDocument.createElement("span");
          el.ownerDocument.body.append(probe);
          const color = (token) => {
            probe.style.color = `var(--color-${token})`;
            return getComputedStyle(probe).color;
          };
          const s = getComputedStyle(el);
          const result = { background: s.backgroundColor, color: s.color, primary: color("primary-900"), foreground: color("neutral-100") };
          probe.remove();
          return result;
        });
        assert.equal(actual.background, actual.primary, `${mode} Save changes uses primary-900`);
        assert.equal(actual.color, actual.foreground);
      }
      const example = await page.locator("pre").filter({ hasText: "Save changes" }).innerText();
      assert.match(example, /bg-color:primary-900/);
      assert.match(example, /text-color:neutral-100/);
    });
    await open("standard-bases--variable", theme, true);
    await page.frameLocator("#storybook-preview-iframe").getByRole("heading", { name: "variable", exact: true }).waitFor();
    for (const [name, trigger, popup] of [
      ["settings", page.getByRole("switch", { name: "Settings", exact: true }), page.getByRole("dialog", { name: "Settings", exact: true })],
      ["palette", page.getByRole("button", { name: "Primary palette primary: ink", exact: true }), page.getByRole("listbox", { name: "Primary palette", exact: true })],
    ]) {
      await check(`${theme} ${name} menu material`, async () => {
        await trigger.click();
        await popup.waitFor();
        const neutral = await page
          .frameLocator("#storybook-preview-iframe")
          .locator("html")
          .evaluate((el) => getComputedStyle(el).getPropertyValue("--color-neutral-100").trim());
        const material = await popup.evaluate((el, neutral) => {
          const canvas = document.createElement("canvas");
          canvas.width = canvas.height = 1;
          const context = canvas.getContext("2d");
          const pixel = (color) => {
            context.clearRect(0, 0, 1, 1);
            context.fillStyle = color;
            context.fillRect(0, 0, 1, 1);
            return [...context.getImageData(0, 0, 1, 1).data].join(",");
          };
          const ancestors = [];
          for (let node = el; node && node !== document.body; node = node.parentElement) ancestors.push(node);
          const painted = [...ancestors, ...el.querySelectorAll("div")].filter((node) => node.clientWidth >= 100 && getComputedStyle(node).backgroundColor !== "rgba(0, 0, 0, 0)");
          return painted.map((node) => {
            const s = getComputedStyle(node);
            return { radius: s.borderRadius, background: s.backgroundColor, matchesNeutral: pixel(s.backgroundColor) === pixel(neutral), shadow: s.boxShadow, borderWidth: s.borderTopWidth };
          });
        }, neutral);
        assert.ok(
          material.some((s) => s.radius === "8px" && s.matchesNeutral && s.shadow !== "none" && s.borderWidth === "1px"),
          `Menu uses opaque neutral-100, 8px corners, border and shadow: ${JSON.stringify(material)}`,
        );
      });
      if (await popup.isVisible()) {
        await page.keyboard.press("Escape");
        await popup.waitFor({ state: "hidden" });
        await page.waitForFunction((el) => el === document.activeElement, await trigger.elementHandle());
        assert.equal(await trigger.evaluate((el) => el === document.activeElement), true, `${name} returns focus`);
      }
    }
  }
  if (failures.length) throw new AggregateError(failures, failures.map((error) => error.message).join("\n"));
  return evidence;
}
