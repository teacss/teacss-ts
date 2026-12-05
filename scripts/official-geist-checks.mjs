export async function checkGeist(page, fixture, result, check) {
  // Measure native keyboard styling independently of TeaCSS. Some platforms
  // activate buttons on Space release without exposing a held-key :active state.
  const native = await page.context().browser().newPage();
  try {
    await native.setContent('<!doctype html><button type="button">Native keyboard probe</button>');
    const button = native.getByRole("button", { name: "Native keyboard probe" });
    await button.evaluate((node) => {
      node.dataset.clicks = "0";
      node.addEventListener("click", () => {
        node.dataset.clicks = String(Number(node.dataset.clicks) + 1);
      });
    });
    await native.mouse.move(0, 0);
    await button.focus();
    await native.keyboard.down("Space");
    const held = await button.evaluate((node) => ({ focused: document.activeElement === node, active: node.matches(":active"), hover: node.matches(":hover") }));
    await native.keyboard.up("Space");
    const clicks = await button.evaluate((node) => Number(node.dataset.clicks));
    check("native keyboard probe receives focused non-hover Space activation exactly once", held.focused && !held.hover && clicks === 1, { ...held, clicks });
    result.keyboardActivation = { nativeHeldSpaceActive: held.active, nativeSpaceClicks: clicks, officialChecks: 0, baselineStyleChecks: 0 };
  } finally {
    await native.close();
  }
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
        active: node.matches(":active"),
        focused: document.activeElement === node,
        hover: node.matches(":hover"),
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
        numeric: s.fontVariantNumeric,
        transitionProperty: s.transitionProperty,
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
    await page.locator("#buttons").evaluate((root) => {
      for (const node of root.children) {
        node.dataset.clicks = "0";
        node.addEventListener("click", () => {
          node.dataset.clicks = String(Number(node.dataset.clicks) + 1);
        });
      }
    });
    for (const mode of ["light", "dark"]) {
      await page.evaluate((mode) => {
        document.documentElement.dataset.cssAppearance = mode;
      }, mode);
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
      check(`${mode} grid, cell and cross share the neutral line color without changing text`, gridColors.grid === reference.line && gridColors.cellInline === reference.line && gridColors.cellBlock === reference.line && gridColors.cross === reference.line && gridColors.gridText === gridColors.cellText, gridColors);
      for (const material of fixture.materials) {
        const actual = await read(`surface-${material}`);
        const border = material === "menu" || material === "panel" || (["tooltip", "dialog", "fullscreen"].includes(material) && mode === "dark") ? reference.line : "rgba(0, 0, 0, 0)";
        check(`${route} ${mode} ${material} fill/border`, actual.background === (material === "sunken" ? reference.sunken : reference.fill) && actual.border === border && actual.borderWidth === "1px", actual);
        check(`${material} radius follows its @radius step`, actual.radius === { panel: "8px", sunken: "0px", tooltip: "6px", menu: "8px", dialog: "8px", fullscreen: "16px" }[material], actual);
        check(`${material} shadow`, ["panel", "sunken"].includes(material) ? actual.shadow === "none" : actual.shadow !== "none", actual);
      }
      const borders = Object.fromEntries(await Promise.all(["primary-border", "dialog-own", "fullscreen-own", "tooltip-surface-own", "tip-own", "modal-own", "own-sheet", "dialog-plain", "modal-plain"].map(async (id) => [id, (await read(id)).border])));
      const plain = mode === "dark" ? reference.line : "rgba(0, 0, 0, 0)";
      check(
        `${route} ${mode} a product's border-color wins over the dialog and tooltip surfaces`,
        ["dialog-own", "fullscreen-own", "tooltip-surface-own", "tip-own", "modal-own", "own-sheet"].every((id) => borders[id] === borders["primary-border"]),
        borders,
      );
      check(`${route} ${mode} a plain dialog surface keeps its border`, borders["dialog-plain"] === plain && borders["modal-plain"] === plain, { plain, borders });
      for (const palette of route === fixture.routes[0] ? fixture.palettes : ["ink"]) {
        await page.evaluate((palette) => {
          document.documentElement.dataset.cssPrimary = palette;
        }, palette);
        await page.waitForFunction(() => document.getAnimations().length === 0);
        for (const entry of await contrast()) verifyContrast(`${mode}/${palette} ${entry.id} normal contrast`, entry);
        for (const variant of palette === "ink" ? fixture.variants : ["primary"]) {
          const button = page.locator(`#btn-${variant}`);
          const normal = await read(`btn-${variant}`);
          check(`${variant} normal color step`, normal.background === (await roleColor(buttonSteps[variant][0])), normal);
          await page.mouse.move(0, 0);
          await button.focus();
          const clicksBefore = await button.evaluate((node) => Number(node.dataset.clicks));
          await page.keyboard.down("Space");
          const keyboardActive = await read(`btn-${variant}`);
          check(`${variant} keyboard press retains focus without hover`, keyboardActive.focused && !keyboardActive.hover, keyboardActive);
          if (result.keyboardActivation.nativeHeldSpaceActive || keyboardActive.active) {
            check(`${variant} keyboard press uses active step without hover`, keyboardActive.active && keyboardActive.background === (await roleColor(buttonSteps[variant][2])) && keyboardActive.transition === "0s", keyboardActive);
          } else {
            check(`${variant} keyboard press preserves baseline styling when native held-Space active is unavailable`, keyboardActive.background === normal.background && keyboardActive.color === normal.color && keyboardActive.shadow === normal.shadow && keyboardActive.transition === normal.transition, {
              normal,
              keyboardActive,
            });
            result.keyboardActivation.baselineStyleChecks++;
          }
          await page.keyboard.up("Space");
          const clicksAfter = await button.evaluate((node) => Number(node.dataset.clicks));
          check(`${variant} keyboard release activates exactly once`, clicksAfter - clicksBefore === 1, { clicksBefore, clicksAfter });
          result.keyboardActivation.officialChecks++;
          await button.hover();
          await page.waitForFunction((id) => document.getElementById(id).getAnimations().length === 0, `btn-${variant}`);
          const hover = (await contrast()).find((entry) => entry.id === `btn-${variant}`);
          verifyContrast(`${mode}/${palette} ${variant} hover contrast`, hover);
          check(`${variant} hover color step`, hover.background === (await roleColor(buttonSteps[variant][1])), hover);
          await page.mouse.down();
          const active = (await contrast()).find((entry) => entry.id === `btn-${variant}`);
          const state = await read(`btn-${variant}`);
          verifyContrast(`${mode}/${palette} ${variant} active contrast`, active);
          check(`${variant} active color step`, active.background === (await roleColor(buttonSteps[variant][2])), active);
          if (["primary", "general", "success", "warning", "failure"].includes(variant)) check(`${variant} inset press cue`, state.shadow !== "none", state);
          check(`${variant} immediate press without scale`, state.scale === "none" && state.transition === "0s", state);
          await page.mouse.up();
          await page.mouse.move(0, 0);
        }
      }
    }
    for (const width of [375, 900]) {
      await page.setViewportSize({ width, height: 1100 });
      for (const id of ["btn-primary", "input", "select", "textarea"]) check(`${id} mobile text at ${width}`, (await read(id)).fontSize === (width < 768 ? "16px" : "14px"));
      const stat = await read("stat");
      check(`stat value stays at the 24px application heading size at ${width}`, stat.fontSize === "24px" && stat.lineHeight === "30px" && stat.numeric === "tabular-nums", stat);
      const large = await read("large");
      check("large geometry", large.height === 48 && large.fontSize === "18px" && large.padding === "24px", large);
      const pendingBefore = await read("pending");
      await page.locator("#pending").evaluate((node) => node.setAttribute("aria-busy", "true"));
      const pendingAfter = await read("pending");
      const pendingOpacity = await page.locator("#pending>span").evaluate((node) => getComputedStyle(node).opacity);
      check("busy button without a spinner keeps its label and size", pendingOpacity === "1" && pendingBefore.width === pendingAfter.width && pendingBefore.height === pendingAfter.height, { pendingBefore, pendingAfter, pendingOpacity });
      await page.locator("#pending").evaluate((node) => node.removeAttribute("aria-busy"));
      const before = await read("loading");
      await page.locator("#loading").evaluate((node) => node.setAttribute("aria-busy", "true"));
      const after = await read("loading");
      const spinnerState = () =>
        page.locator("#loading").evaluate((node) => {
          const spinner = node.querySelector(".btn-spinner");
          return { opacity: getComputedStyle(node.firstElementChild).opacity, visible: getComputedStyle(spinner).visibility, position: getComputedStyle(spinner).position };
        });
      const early = await spinnerState();
      await page.waitForFunction(() => getComputedStyle(document.querySelector("#loading>.btn-spinner")).visibility === "visible");
      const late = await spinnerState();
      check("loading keeps its size and label and shows the spinner after a delay", before.width === after.width && before.height === after.height && early.opacity === "1" && early.visible === "hidden" && late.visible === "visible" && late.position === "static", { before, after, early, late });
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
    for (const direction of ["ltr", "rtl"]) {
      const sheets = await page.evaluate(async (direction) => {
        const nodes = [...document.querySelectorAll('[id^="sheet-"]')];
        const readSheet = (node) => {
          const s = getComputedStyle(node);
          return {
            id: node.id,
            corners: [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomLeftRadius, s.borderBottomRightRadius],
            translate: s.translate,
            margins: { "block-start": s.marginBlockStart, "block-end": s.marginBlockEnd, "inline-start": s.marginInlineStart, "inline-end": s.marginInlineEnd },
            opacity: s.opacity,
            duration: s.transitionDuration,
          };
        };
        for (const node of nodes) {
          node.dir = direction;
          node.removeAttribute("open");
        }
        await Promise.all(nodes.flatMap((node) => node.getAnimations().map((animation) => animation.finished)));
        const closed = nodes.map(readSheet);
        for (const node of nodes) node.setAttribute("open", "");
        await Promise.all(nodes.flatMap((node) => node.getAnimations().map((animation) => animation.finished)));
        return { closed, open: nodes.map(readSheet) };
      }, direction);
      const offsets = { top: "0px -4px", bottom: "0px 4px", left: "-4px", right: "4px" };
      const side = (sheet) => sheet.id.slice(6);
      const logical = (sheet) => side(sheet) in sheet.margins;
      for (const sheet of [...sheets.closed, ...sheets.open])
        check(
          `${direction} ${sheet.id} viewport corners are square`,
          sheet.corners.every((radius) => radius === "0px"),
          sheet,
        );
      for (const sheet of sheets.closed) check(`${direction} ${sheet.id} exits by 4px with opacity`, (logical(sheet) ? sheet.margins[side(sheet)] === "-4px" : sheet.translate === offsets[side(sheet)]) && sheet.opacity === "0", sheet);
      for (const sheet of sheets.open) check(`${direction} ${sheet.id} opens in place in 150ms`, (logical(sheet) ? sheet.margins[side(sheet)] === "0px" : sheet.translate === "0px") && sheet.opacity === "1" && sheet.duration.split(", ").every((value) => value === "0.15s"), sheet);
    }
    check("dock action has a control radius", (await read("dock-control")).radius === "6px");
    const crossfade = await read("crossfade");
    check("icon crossfade animates only opacity in 150ms", crossfade.transitionProperty === "opacity" && crossfade.transition === "0.15s", crossfade);
    await page.locator("#atomic-button").hover();
    await page.mouse.down();
    const atomicButton = await read("atomic-button");
    check("atomic state color overrides Official variant", atomicButton.background === (await roleColor("neutral-400")), atomicButton);
    await page.mouse.up();
    const override = await read("override");
    check("atomic typography overrides role geometry", override.fontSize === "20px" && override.fontWeight === "400" && override.lineHeight === "30px", override);
    await page.emulateMedia({ reducedMotion: "reduce" });
    check("reduced motion stops button transitions", (await read("btn-primary")).transition === "0s");
    check("reduced motion stops icon crossfade", (await read("crossfade")).transition === "0s");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    result.routes.push(`geist ${route}`);
  }
  if (result.name !== "webkit") {
    await page.emulateMedia({ forcedColors: "active" });
    for (const material of fixture.materials) {
      const actual = await read(`surface-${material}`);
      check(`forced colors ${material} visible border`, actual.borderWidth === "1px" && actual.border !== actual.background && actual.border !== "rgba(0, 0, 0, 0)", actual);
    }
    await page.emulateMedia({ forcedColors: "none" });
  }
  const edge = (id) =>
    page.locator(`#${id}`).evaluate((node) => {
      const s = getComputedStyle(node);
      return {
        corners: [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomRightRadius, s.borderBottomLeftRadius],
        lines: [s.borderTopWidth, s.borderRightWidth, s.borderBottomWidth, s.borderLeftWidth].join(" "),
        lineColor: s.borderBottomColor,
        direction: s.flexDirection,
      };
    });
  const edges = {
    "edge-block-start": "0px 0px 1px 0px",
    "edge-block-end": "1px 0px 0px 0px",
    "edge-inline-start": "0px 1px 0px 0px",
    "edge-inline-end": "0px 0px 0px 1px",
    "edge-inline-start-rtl": "0px 0px 0px 1px",
    "edge-inline-end-rtl": "0px 1px 0px 0px",
  };
  for (const step of fixture.radiusSteps) {
    await page.goto(new URL(`?radius=${step}`, fixture.url).href);
    await page.setViewportSize({ width: 900, height: 1100 });
    for (const [id, lines] of Object.entries(edges)) {
      const actual = await edge(id);
      check(`${step} ${id} is square and keeps one line toward the content`, actual.corners.every((radius) => radius === "0px") && actual.lines === lines, actual);
    }
    const colors = { docked: (await edge("edge-block-start")).lineColor, framed: (await edge("toolbar")).lineColor };
    check(`${step} a docked line keeps the toolbar's line color`, colors.docked === colors.framed, colors);
    const buttons = { docked: (await read("edge-btn")).radius, framed: (await read("toolbar-btn")).radius };
    check(`${step} buttons in a docked bar keep the derived corner`, buttons.docked === buttons.framed, buttons);
    result.routes.push(`geist radius ${step}`);
  }
  await page.goto(new URL("?radius=medium", fixture.url).href);
  await page.setViewportSize({ width: 1200, height: 800 });
  const wide = { conditional: await edge("edge-conditional"), overlap: await edge("edge-overlap"), noLine: await edge("edge-no-line"), rounded: await edge("edge-rounded") };
  check("a vertical bar docked from md up keeps its inline-end line", wide.conditional.direction === "column" && wide.conditional.lines === "0px 1px 0px 0px", wide.conditional);
  check("an edge set under a condition replaces the base edge's line", wide.overlap.lines === "0px 1px 0px 0px", wide.overlap);
  check("border-n-width:0 removes a docked bar's line", wide.noLine.lines === "0px 0px 0px 0px", wide.noLine);
  check(
    "rd:2x rounds a docked bar",
    wide.rounded.corners.every((radius) => radius === "4px"),
    wide.rounded,
  );
  await page.setViewportSize({ width: 600, height: 800 });
  const narrow = { conditional: await edge("edge-conditional"), overlap: await edge("edge-overlap") };
  check("below md the conditional bar is a top bar", narrow.conditional.direction === "row" && narrow.conditional.lines === "0px 0px 1px 0px", narrow.conditional);
  check("below md the base edge keeps its line", narrow.overlap.lines === "0px 0px 1px 0px", narrow.overlap);
  const joinCorners = async (ids) => Object.fromEntries(await Promise.all(ids.map(async (id) => [id, (await edge(id)).corners.join(" ")])));
  for (const [step, r] of [
    ["medium", "6px"],
    ["large", "9px"],
  ]) {
    await page.goto(new URL(`?radius=${step}`, fixture.url).href);
    await page.setViewportSize({ width: 1200, height: 800 });
    const ends = await joinCorners(["md-first", "md-rtl-first", "cq-first", "md-last", "md-rtl-last", "cq-last"]);
    check(
      `${step} a conditional join--block keeps both outer corners of its first and last child`,
      Object.entries(ends).every(([id, corners]) => corners === (id.endsWith("-first") ? `${r} ${r} 0px 0px` : `0px 0px ${r} ${r}`)),
      ends,
    );
  }
  await page.goto(new URL("?radius=medium", fixture.url).href);
  await page.setViewportSize({ width: 600, height: 800 });
  const row = await joinCorners(["md-first", "md-last", "own-first"]);
  check("below md the join is a row again", row["md-first"] === "6px 0px 0px 6px" && row["md-last"] === "0px 6px 6px 0px", row);
  check("the bare join--block keeps a product's rd:2x", row["own-first"] === "4px 4px 0px 0px", row);
  for (const width of [1280, 320]) {
    await page.setViewportSize({ width, height: 800 });
    const brands = await page.evaluate(() => {
      const long = document.getElementById("brand-long");
      return { scrollHeight: long.scrollHeight, clientHeight: long.clientHeight, short: document.getElementById("brand-short").getBoundingClientRect().height };
    });
    check(`a long navbar brand holds all of its lines at ${width}px`, brands.scrollHeight <= brands.clientHeight, brands);
    check(`a one-line navbar brand keeps its height at ${width}px`, brands.short === (width === 320 ? 36 : 32), brands);
  }
  for (const direction of ["ltr", "rtl"]) {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(new URL(`?tips=${direction}`, fixture.url).href);
    const tips = await page.evaluate(() =>
      Object.fromEntries(
        [...document.querySelectorAll(".tooltip-content")].map((tip) => {
          const box = tip.getBoundingClientRect();
          const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
          return [tip.parentElement.id, { left: box.left, right: box.right, unclipped: !!hit && tip.contains(hit) }];
        }),
      ),
    );
    check(
      `placed tips stay on a 320px screen on a ${direction} page`,
      Object.values(tips).every((tip) => tip.left >= 0 && tip.right <= 320),
      tips,
    );
    check(`a toolbar's scroller does not clip its tip on a ${direction} page`, tips["page-toolbar"].unclipped, tips);
    result.routes.push(`geist tips ${direction}`);
  }
}
