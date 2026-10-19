export async function checkGeist(page, fixture, result, check) {
  const verifyContrast = (label, entry) => {
    result.geistContrast ??= { palettes: fixture.palettes.length, samples: 0, minimum: Number.POSITIVE_INFINITY, primaryMinimum: Number.POSITIVE_INFINITY };
    result.geistContrast.samples++;
    result.geistContrast.minimum = Math.min(result.geistContrast.minimum, entry.ratio);
    if (entry.id === "btn-primary") result.geistContrast.primaryMinimum = Math.min(result.geistContrast.primaryMinimum, entry.ratio);
    check(label, entry.ratio >= 4.5, entry);
  };
  const read = async (id) =>
    page.locator(`#${id}`).evaluate((node) => {
      const s = getComputedStyle(node);
      const r = node.getBoundingClientRect();
      return {
        background: s.backgroundColor,
        color: s.color,
        border: s.borderTopColor,
        borderWidth: s.borderTopWidth,
        radius: s.borderTopLeftRadius,
        shadow: s.boxShadow,
        width: r.width,
        height: r.height,
        fontSize: s.fontSize,
        lineHeight: s.lineHeight,
        fontWeight: s.fontWeight,
        padding: s.paddingInlineStart,
        scale: s.scale,
        transition: s.transitionDuration,
        opacity: s.opacity,
        outline: s.outlineWidth,
        outlineStyle: s.outlineStyle,
        outlineColor: s.outlineColor,
      };
    });
  const roleColor = (step) =>
    page.evaluate((step) => {
      if (step === "transparent") return "rgba(0, 0, 0, 0)";
      const probe = document.createElement("span");
      probe.style.color = `var(--color-${step})`;
      document.body.append(probe);
      const color = getComputedStyle(probe).color;
      probe.remove();
      return color;
    }, step);
  const buttonSteps = {
    primary: ["primary-900", "primary-950", "primary-950"],
    outline: ["transparent", "neutral-200", "neutral-300"],
    neutral: ["neutral-200", "neutral-300", "neutral-400"],
    minimal: ["transparent", "neutral-200", "neutral-300"],
    general: ["general-900", "general-950", "general-950"],
    success: ["success-900", "success-950", "success-950"],
    warning: ["warning-900", "warning-950", "warning-950"],
    failure: ["failure-900", "failure-950", "failure-950"],
  };
  const contrast = () =>
    page.locator("#buttons").evaluate((root) => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1;
      const context = canvas.getContext("2d", { colorSpace: "srgb" });
      const lum = (color) => {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        const rgb = context.getImageData(0, 0, 1, 1).data;
        return [0.2126, 0.7152, 0.0722].reduce((sum, weight, index) => {
          const channel = rgb[index] / 255;
          return sum + weight * (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
        }, 0);
      };
      return [...root.children].map((node) => {
        const s = getComputedStyle(node);
        const a = lum(s.color);
        const b = lum(s.backgroundColor === "rgba(0, 0, 0, 0)" ? getComputedStyle(document.body).backgroundColor : s.backgroundColor);
        return { id: node.id, ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), background: s.backgroundColor, color: s.color };
      });
    });
  for (const route of fixture.routes) {
    await page.goto(new URL(route, fixture.url).href);
    await page.setViewportSize({ width: 900, height: 1100 });
    for (const mode of ["light", "dark"]) {
      for (const surface of ["hairline", "layered"]) {
        await page.evaluate(
          ({ mode, surface }) => {
            document.documentElement.dataset.cssAppearance = mode;
            document.documentElement.dataset.cssSurface = surface;
          },
          { mode, surface },
        );
        const reference = await page.evaluate(() => {
          const probe = document.createElement("div");
          document.body.append(probe);
          const color = (step) => {
            probe.style.color = `var(--color-neutral-${step})`;
            return getComputedStyle(probe).color;
          };
          const result = { fill: color(100), sunken: color(150), line: color(500) };
          probe.remove();
          return result;
        });
        const gridColors = await page.evaluate(() => {
          const grid = getComputedStyle(document.getElementById("grid"));
          const cell = getComputedStyle(document.getElementById("grid-cell"));
          const cross = getComputedStyle(document.getElementById("cross"), "::before");
          return { grid: grid.borderTopColor, cellInline: cell.borderInlineEndColor, cellBlock: cell.borderBottomColor, cross: cross.borderTopColor, gridText: grid.color, cellText: cell.color };
        });
        check(
          `${mode}/${surface} grid, cell and cross share the neutral line color without changing text`,
          gridColors.grid === reference.line && gridColors.cellInline === reference.line && gridColors.cellBlock === reference.line && gridColors.cross === reference.line && gridColors.gridText === gridColors.cellText,
          gridColors,
        );
        for (const material of fixture.materials) {
          const actual = await read(`material-${material}`);
          const border = material === "menu" || (material === "surface" && surface === "hairline") || (["tooltip", "dialog", "fullscreen"].includes(material) && mode === "dark") ? reference.line : "rgba(0, 0, 0, 0)";
          check(`${route} ${mode}/${surface} ${material} fill/border`, actual.background === (material === "sunken" ? reference.sunken : reference.fill) && actual.border === border && actual.borderWidth === "1px", actual);
          check(`${material} radius`, actual.radius === { surface: "8px", sunken: "0px", tooltip: "4px", menu: "8px", dialog: "8px", fullscreen: "16px" }[material], actual);
          check(`${material} shadow`, ["surface", "sunken"].includes(material) ? actual.shadow === "none" : actual.shadow !== "none", actual);
        }
        for (const palette of route === fixture.routes[0] ? fixture.palettes : ["ink"]) {
          await page.evaluate((palette) => {
            document.documentElement.dataset.cssPrimary = palette;
          }, palette);
          await page.waitForFunction(() => document.getAnimations().length === 0);
          for (const entry of await contrast()) verifyContrast(`${mode}/${surface}/${palette} ${entry.id} normal contrast`, entry);
          for (const variant of palette === "ink" ? fixture.variants : ["primary"]) {
            const button = page.locator(`#btn-${variant}`);
            const normal = await read(`btn-${variant}`);
            check(`${variant} normal color step`, normal.background === (await roleColor(buttonSteps[variant][0])), normal);
            await button.hover();
            await page.waitForFunction((id) => document.getElementById(id).getAnimations().length === 0, `btn-${variant}`);
            const hover = (await contrast()).find((entry) => entry.id === `btn-${variant}`);
            verifyContrast(`${mode}/${surface}/${palette} ${variant} hover contrast`, hover);
            check(`${variant} hover color step`, hover.background === (await roleColor(buttonSteps[variant][1])), hover);
            await page.mouse.down();
            const active = (await contrast()).find((entry) => entry.id === `btn-${variant}`);
            const state = await read(`btn-${variant}`);
            verifyContrast(`${mode}/${surface}/${palette} ${variant} active contrast`, active);
            check(`${variant} active color step`, active.background === (await roleColor(buttonSteps[variant][2])), active);
            if (["primary", "general", "success", "warning", "failure"].includes(variant)) check(`${variant} inset press cue`, state.shadow !== "none", state);
            check(`${variant} immediate press without scale`, state.scale === "none" && state.transition === "0s", state);
            await page.mouse.up();
            await page.mouse.move(0, 0);
          }
        }
      }
    }
    for (const width of [375, 900]) {
      await page.setViewportSize({ width, height: 1100 });
      for (const id of ["btn-primary", "input", "select", "textarea"]) check(`${id} mobile text at ${width}`, (await read(id)).fontSize === (width < 768 ? "16px" : "14px"));
      const large = await read("large");
      check("large geometry", large.height === 48 && large.fontSize === "18px" && large.padding === "24px", large);
      const before = await read("loading");
      await page.locator("#loading").evaluate((node) => node.setAttribute("aria-busy", "true"));
      const after = await read("loading");
      const loading = await page.locator("#loading").evaluate((node) => {
        const r = node.getBoundingClientRect();
        const spinner = node.querySelector(".btn-spinner");
        const s = spinner.getBoundingClientRect();
        return { opacity: getComputedStyle(node.firstElementChild).opacity, visible: getComputedStyle(spinner).visibility, dx: s.left + s.width / 2 - (r.left + r.width / 2), dy: s.top + s.height / 2 - (r.top + r.height / 2) };
      });
      check("loading preserves size and centers visible spinner", before.width === after.width && before.height === after.height && loading.opacity === "0" && loading.visible === "visible" && Math.abs(loading.dx) < 0.1 && Math.abs(loading.dy) < 0.1, { before, after, loading });
      await page.locator("#loading").evaluate((node) => node.removeAttribute("aria-busy"));
    }
    await page.locator("#loading").focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await page.waitForFunction(() => document.getElementById("loading").getAnimations().length === 0);
    const focus = await read("loading");
    check("keyboard focus ring", focus.outline === "2px" && focus.outlineStyle !== "none" && focus.outlineColor === (await roleColor("focused-900")), focus);
    check("disabled and aria-disabled are dimmed", (await read("disabled")).opacity === "0.64" && (await read("aria-disabled")).opacity === "0.64");
    await page.locator("#large").focus();
    await page.keyboard.press("Tab");
    check("native disabled is skipped while aria-disabled remains focusable", await page.locator("#aria-disabled").evaluate((node) => document.activeElement === node));
    await page.locator("#disabled").evaluate((node) => node.focus());
    check("native disabled cannot steal focus", await page.locator("#aria-disabled").evaluate((node) => document.activeElement === node));
    for (const direction of ["ltr", "rtl"]) {
      await page.locator("#grid").evaluate((node, direction) => {
        node.dir = direction;
        node.style.borderColor = "rgb(90, 100, 110)";
      }, direction);
      const geometry = await page.evaluate(() => {
        const grid = document.getElementById("grid");
        const cross = document.getElementById("cross");
        const cell = document.getElementById("grid-cell");
        const c = cell.getBoundingClientRect();
        const a = grid.getBoundingClientRect();
        const b = cross.getBoundingClientRect();
        const h = getComputedStyle(cross, "::before");
        const v = getComputedStyle(cross, "::after");
        return {
          dx: b.left + b.width / 2 - a.left - grid.clientLeft - grid.clientWidth / 2,
          dy: b.top + b.height / 2 - a.top - grid.clientTop - grid.clientHeight / 2,
          width: b.width,
          height: b.height,
          horizontal: h.borderTopWidth,
          vertical: v.borderInlineStartWidth,
          color: h.borderTopColor,
          expected: getComputedStyle(grid).borderTopColor,
          cellInline: getComputedStyle(cell).borderInlineEndColor,
          cellBlock: getComputedStyle(cell).borderBottomColor,
          intersectionX: b.left + b.width / 2 - (grid.dir === "rtl" ? c.left : c.right),
          intersectionY: b.top + b.height / 2 - c.bottom,
        };
      });
      check("site cross is 9px with inherited 1px lines", geometry.width === 9 && geometry.height === 9 && geometry.horizontal === "1px" && geometry.vertical === "1px" && geometry.color === geometry.expected, geometry);
      check("site cross centered at intersection", Math.abs(geometry.dx) < 1 && Math.abs(geometry.dy) < 1 && Math.abs(geometry.intersectionX) < 1 && Math.abs(geometry.intersectionY) < 1, geometry);
      check("custom grid border propagates to cell dividers", geometry.cellInline === geometry.expected && geometry.cellBlock === geometry.expected, geometry);
    }
    for (const id of ["brand", "pagination"]) {
      await page.locator(`#${id}`).hover();
      await page.mouse.down();
      check(`${id} press never scales`, (await read(id)).scale === "none");
      await page.mouse.up();
    }
    const motion = await page.evaluate(() => ({ translate: getComputedStyle(document.getElementById("fade")).translate, duration: getComputedStyle(document.getElementById("modal")).transitionDuration }));
    check("overlay entry uses 4px and 150ms", motion.translate === "0px 4px" && motion.duration.split(", ").every((value) => value === "0.15s"), motion);
    await page.locator("#atomic-button").hover();
    await page.mouse.down();
    const atomicButton = await read("atomic-button");
    check("atomic state color overrides Official variant", atomicButton.background === (await roleColor("neutral-400")), atomicButton);
    await page.mouse.up();
    const override = await read("override");
    check("atomic typography overrides role geometry", override.fontSize === "20px" && override.fontWeight === "400" && override.lineHeight === "30px", override);
    await page.emulateMedia({ reducedMotion: "reduce" });
    check("reduced motion stops button transitions", (await read("btn-primary")).transition === "0s");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    result.routes.push(`geist ${route}`);
  }
  if (result.name !== "webkit") {
    await page.emulateMedia({ forcedColors: "active" });
    for (const material of fixture.materials) {
      const actual = await read(`material-${material}`);
      check(`forced colors ${material} visible border`, actual.borderWidth === "1px" && actual.border !== actual.background && actual.border !== "rgba(0, 0, 0, 0)", actual);
    }
    await page.emulateMedia({ forcedColors: "none" });
  }
}
