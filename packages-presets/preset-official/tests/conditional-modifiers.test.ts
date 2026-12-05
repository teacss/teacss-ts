import { describe, expect, it } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { generate, parse, walk } from "css-tree";
import { presetOfficial } from "../src";

const generator = createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });

async function declarations(input: string[], property: string) {
  const { css } = await (await generator).generate(input, { preflights: false });
  const entries: string[] = [];
  walk(parse(css), {
    visit: "Rule",
    enter(rule) {
      const scope = this.atrule?.prelude ? `@${this.atrule.name} ${generate(this.atrule.prelude)} ` : "";
      rule.block.children.forEach((declaration) => {
        if (declaration.type === "Declaration" && declaration.property === property) entries.push(`${scope}${generate(rule.prelude)}{${property}:${generate(declaration.value)}}`);
      });
    },
  });
  return entries;
}

describe("conditional Official modifiers", () => {
  it("emits the complete vertical step layout from the conditional owner", async () => {
    expect(await declarations(["step-group--vertical@hover"], "grid-template-columns")).toEqual([":where(.step-group--vertical\\@hover:hover)>:where(.step)>.step-row{grid-template-columns:2.5rem minmax(0,1fr)}"]);
    expect(await declarations(["step-group--vertical@md"], "height")).toEqual(["@media (min-width:1024px) :where(.step-group--vertical\\@md)>:where(.step)>:where(.step-row)>.step-connector{height:100%}"]);
    expect(await declarations(["step-row"], "grid-template-columns")).toEqual([":where(.step-row){grid-template-columns:auto}"]);
    expect(await declarations(["step-connector"], "translate")).toEqual([]);
  });

  it("emits timeline and toolbar child changes from their conditional owner", async () => {
    expect(await declarations(["timeline--vertical@hover"], "grid-area")).toEqual([":where(.timeline--vertical\\@hover:hover)>:where(.timeline-item)>.timeline-start{grid-area:1/1/4/2}", ":where(.timeline--vertical\\@hover:hover)>:where(.timeline-item)>.timeline-end{grid-area:1/3/4/4}"]);
    expect(await declarations(["toolbar--vertical@hover"], "border-inline-start-width")).toEqual([":where(.toolbar--vertical\\@hover:hover)>.toolbar-separator{border-inline-start-width:0px}"]);
    expect(await declarations(["timeline-start"], "grid-area")).toEqual([":where(.timeline-start){grid-area:1/1/2/4}"]);
    expect(await declarations(["toolbar-separator"], "border-inline-start-width")).toEqual([":where(.toolbar-separator){border-inline-start-width:1px}"]);
  });

  it("keeps emission independent of candidate scan order", async () => {
    const tokens = ["step-row", "step-connector", "step-group--vertical@hover", "timeline-start", "timeline--vertical@md", "toolbar-separator", "toolbar--vertical"];
    expect(await declarations(tokens, "grid-template-columns")).toEqual(await declarations([...tokens].reverse(), "grid-template-columns"));
  });

  it("keeps peer sibling conditions attached to the owner before descending to parts", async () => {
    expect(await declarations(["step-group--vertical@peer-checked"], "grid-template-columns")).toEqual(["[data-css-peer]:checked~:where(.step-group--vertical\\@peer-checked)>:where(.step)>.step-row{grid-template-columns:2.5rem minmax(0,1fr)}"]);
    expect(await declarations(["timeline--vertical@peer-checked"], "grid-area")).toEqual([
      "[data-css-peer]:checked~:where(.timeline--vertical\\@peer-checked)>:where(.timeline-item)>.timeline-start{grid-area:1/1/4/2}",
      "[data-css-peer]:checked~:where(.timeline--vertical\\@peer-checked)>:where(.timeline-item)>.timeline-end{grid-area:1/3/4/4}",
    ]);
  });

  it("lets grid and affix edge conditions vary independently", async () => {
    expect(await declarations(["input-shell--grid@md"], "grid-area")).toEqual(["@media (min-width:1024px) .input-shell.input-shell--grid\\@md>.input-affix{grid-area:var(--teacss-official-affix-area)}"]);
    expect(await declarations(["input-affix", "input-affix--block-start@!sm", "input-affix--inline-start@sm"], "--teacss-official-affix-area")).toEqual([
      ".input-affix{--teacss-official-affix-area:auto}",
      "@media not (min-width:768px) .input-affix--block-start\\@\\!sm{--teacss-official-affix-area:1 / 1 / auto / -1}",
      "@media (min-width:768px) .input-affix--inline-start\\@sm{--teacss-official-affix-area:2 / 1 / auto / auto}",
    ]);
    expect(await declarations(["input-shell--grid"], "border-width")).toEqual([]);
  });

  it("resets inherited swap parameters and keeps every pose inside motion-safe", async () => {
    expect(await declarations(["swap", "swap--active"], "--teacss-official-swap-on-rotate")).toEqual([".swap{--teacss-official-swap-on-rotate:initial}", ".swap--active{--teacss-official-swap-on-rotate:0deg}"]);
    for (const [modifier, property] of [
      ["swap--rotate@md", "rotate"],
      ["swap--scale@hover", "scale"],
    ]) {
      const poses = await declarations([modifier!], property!);
      expect(poses.length).toBe(4);
      expect(poses.every((entry) => entry.includes("prefers-reduced-motion:no-preference"))).toBe(true);
      expect(poses.some((entry) => entry.includes("swap--active"))).toBe(false);
      expect(poses.some((entry) => entry.includes(",none)"))).toBe(true);
    }
  });

  it("restores the outer corners of a conditional join--block's first and last child (teacss-rs #943)", async () => {
    const restored = async (property: string) => (await declarations(["join--block@md"], property)).filter((entry) => entry.endsWith(`{${property}:var(--radius-3x)}`));
    expect(await restored("border-start-end-radius")).toEqual(["@media (min-width:1024px) .join--block\\@md:not(:root,.join--block)>*:not([hidden]):has(~*:not([hidden])):not(*:not([hidden])~*){border-start-end-radius:var(--radius-3x)}"]);
    expect(await restored("border-end-start-radius")).toEqual(["@media (min-width:1024px) .join--block\\@md:not(:root,.join--block)>*:not([hidden])~*:not([hidden]):not(:has(~*:not([hidden]))){border-end-start-radius:var(--radius-3x)}"]);
  });

  it("excludes native mixed on faces even under compounded relation conditions", async () => {
    for (const property of ["opacity", "user-select"]) {
      const output = (await declarations(["swap--active@group-hover@group-focus-within"], property)).join("\n");
      expect(output).toContain(".swap-on:where(:not(.swap>input:indeterminate~.swap-on))");
    }
  });
});

describe("field error ownership", () => {
  it("uses only explicit direct sources owned by the same field", async () => {
    const output = (await declarations(["field-error"], "visibility")).join("\n");
    expect(output).toContain(":where(.field>");
    expect(output).toContain(":is(.input-shell,.floating-label,.field-row)");
    expect(output).toContain(":has(>:is(input,textarea,select)");
    expect(output).toContain(":not(.field,.field-group)");
    expect(output).not.toContain(":has(:user-invalid)");
    expect(output).not.toContain(":has([aria-invalid]");
    expect(output).toContain("~.field-error{visibility:visible}");
  });
});
