import { describe, expect, it } from "bun:test";
import { renderDemo, renderStoryNode } from "@teacss/storybooks/testing";
import { createElement } from "react";
import { colors } from "../../../packages-presets/preset-standard/src/themes/colors";
import { modes } from "../../../packages-presets/preset-standard/src/themes/modes";
import { SCALE_STEPS } from "../../../packages-presets/preset-standard/src/themes/roles";
import { ColorsPalette, createPaletteCopy, type PaletteCopyState } from "./ColorsPalette";

describe("ColorsPalette", () => {
  it("lists one shared step-role table per group, with the bright-solid families named", () => {
    const html = renderDemo(ColorsPalette);
    for (const [group, solid, text] of [
      ["neutral", "Raw solid background; ordinary controls use 200–400", "High-contrast text: body, heading"],
      ["primary", "Raw solid background; main actions use primary-900", "High-contrast text"],
    ]) {
      const table = html.slice(html.indexOf(`data-palette-roles="${group}"`));
      expect(table).toContain(`${group} step roles (light and dark)`);
      expect(table).toContain(`>${solid}</td>`);
      expect(table).toContain(`>${text}</td>`);
      expect((table.slice(0, table.indexOf("</table>")).match(/<tr>/g) ?? []).length).toEqual(13);
    }
    expect(html).toContain("amber, yellow, lime, mint and sky are designed for dark text on 800/850, as is ink in dark mode");
  });

  it("splits the families into neutral and primary groups under one matrix", () => {
    const html = renderDemo(ColorsPalette);
    const neutral = html.indexOf('data-palette-group="neutral"');
    const primary = html.indexOf('data-palette-group="primary"');
    expect(neutral).toBeGreaterThan(-1);
    expect(primary).toBeGreaterThan(neutral);
    for (const family of ["gray", "mauve", "slate", "sage", "olive", "sand"]) {
      const at = html.indexOf(`data-token="bg-color:${family}-100"`);
      expect(at).toBeGreaterThan(neutral);
      expect(at).toBeLessThan(primary);
    }
    for (const family of ["ink", "tomato", "blue", "lime", "sky"]) expect(html.indexOf(`data-token="bg-color:${family}-100"`)).toBeGreaterThan(primary);
    expect((html.match(/role="status"/g) ?? []).length).toEqual(1);
  });

  it("shows the palette matrix by default without example or reference chrome", () => {
    const html = renderDemo(ColorsPalette);

    expect(html.includes('data-examples-reference="open"')).toEqual(false);
    expect(html.includes("data-demo-section-row")).toEqual(false);
    expect(html.includes("data-token-reference")).toEqual(false);
    expect(html.includes('aria-label="palette totals"')).toEqual(false);
    expect(html.includes('aria-label="palette usage bands"')).toEqual(false);
    expect(html.includes('aria-label="palette matrix"')).toEqual(true);
    expect(html.includes("Palette matrix")).toEqual(false);
    expect(html.includes("Every named family is shown in source order.")).toEqual(false);
    expect(html.includes('aria-live="polite"')).toEqual(true);
    expect((html.match(/data-token="/g) ?? []).length).toEqual(384);
  });

  it.each([false, true])("keeps every swatch named without repeating labels over the colors (dark=%s)", (dark) => {
    const html = renderStoryNode(createElement(ColorsPalette, { dark }));
    const swatches = [...html.matchAll(/<button\b([^>]+)>(.*?)<\/button>/g)];

    expect(swatches).toHaveLength(384);
    for (const [, attributes, content] of swatches) {
      const token = attributes.match(/data-token="([^"]+)"/)?.[1];
      expect(attributes).toContain('type="button"');
      expect(attributes).toContain(`aria-label="Copy ${token}"`);
      expect(attributes).toContain(`title="${token} -&gt; `);
      expect(content).toEqual("");
    }
    for (const step of ["100", "150", "200", "300", "400", "500", "600", "700", "800", "850", "900", "950"]) expect(html).toContain(`>${step}</div>`);
  });

  for (const family of ["ink", "lime"] as const) {
    it.each([false, true])(`renders the registered ${family} ramp for each appearance (dark=%s)`, (dark) => {
      const html = renderStoryNode(createElement(ColorsPalette, { dark }));
      const swatches = [...html.matchAll(/<button\b([^>]+)>/g)];
      const ramp = dark ? modes.dark.colors[family] : colors[family];

      expect(swatches.some(([, value]) => value.includes(`data-token="bg-color:${family}-000"`))).toEqual(false);
      for (const step of SCALE_STEPS) {
        const attributes = swatches.find(([, value]) => value.includes(`data-token="bg-color:${family}-${step}"`))?.[1];
        expect(attributes).toContain(`background:${ramp[step]}`);
        expect(attributes).not.toContain("background:transparent");
      }
    });
  }
});

describe("color palette clipboard", () => {
  it("reports success only after the clipboard write resolves", async () => {
    const states: PaletteCopyState[] = [];
    let finish!: () => void;
    const copy = createPaletteCopy(
      (state) => states.push(state),
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    const pending = copy.copy("bg-color:red-500");
    expect(states).toEqual([{ status: "copying", token: "bg-color:red-500" }]);
    finish();
    await pending;
    expect(states.at(-1)).toEqual({ status: "copied", token: "bg-color:red-500" });
  });

  it("reports failure and retains the token when writing is rejected", async () => {
    const states: PaletteCopyState[] = [];
    const copy = createPaletteCopy(
      (state) => states.push(state),
      async () => {
        throw new Error("clipboard denied");
      },
    );
    await copy.copy("bg-color:red-500");
    expect(states).toEqual([
      { status: "copying", token: "bg-color:red-500" },
      { status: "failed", token: "bg-color:red-500" },
    ]);
  });

  it("reports failure when the Clipboard API is unavailable", async () => {
    const states: PaletteCopyState[] = [];
    // bun:test has no browser Clipboard implementation; exercise the real default writer.
    expect(globalThis.navigator?.clipboard).toBeUndefined();
    await createPaletteCopy((state) => states.push(state)).copy("bg-color:ink-900");
    expect(states.at(-1)).toEqual({ status: "failed", token: "bg-color:ink-900" });
  });

  it("lets a repeated token retry succeed and ignores an older completed request", async () => {
    const states: PaletteCopyState[] = [];
    const finish: (() => void)[] = [];
    const copy = createPaletteCopy(
      (state) => states.push(state),
      () =>
        new Promise<void>((resolve) => {
          finish.push(resolve);
        }),
    );
    const first = copy.copy("bg-color:red-500");
    const second = copy.copy("bg-color:blue-500");
    finish[1]();
    await second;
    finish[0]();
    await first;
    expect(states.at(-1)).toEqual({ status: "copied", token: "bg-color:blue-500" });
    expect(states.filter((state) => state.status === "copied")).toHaveLength(1);
    const retry = copy.copy("bg-color:blue-500");
    expect(states.at(-1)?.status).toBe("copying");
    finish[2]();
    await retry;
    expect(states.at(-1)).toEqual({ status: "copied", token: "bg-color:blue-500" });
  });

  it("does not announce completion after the palette unmounts", async () => {
    const states: PaletteCopyState[] = [];
    let finish!: () => void;
    const copy = createPaletteCopy(
      (state) => states.push(state),
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    const pending = copy.copy("bg-color:red-500");
    copy.cancel();
    finish();
    await pending;
    expect(states).toEqual([{ status: "copying", token: "bg-color:red-500" }]);
  });
});
