import { describe, expect, it } from "bun:test";
import { assertMatched } from "../../tests/testers";
import { shortcuts } from "./index";

describe("shortcuts", () => {
  it("uses bare class names for every official shortcut", () => {
    for (const [name] of shortcuts) expect(typeof name === "string" && !name.includes(":")).toEqual(true);
  });

  it("expands the reset profiles to declarations in the resets layer", () => {
    // Declarations, not a token list: no token spells `-webkit-appearance`,
    // `font: inherit`, `font: unset`, or the `list-style` shorthand.
    const resets = shortcuts.filter(([name]) => typeof name === "string" && name.startsWith("reset-"));

    expect(resets.map(([name]) => name)).toEqual(["reset-heading", "reset-list", "reset-button", "reset-select", "reset-textarea", "reset-input", "reset-checkbox", "reset-radio"]);
    for (const [, expansion, meta] of resets) {
      expect(Array.isArray(expansion)).toEqual(true);
      expect(typeof (expansion as unknown[])[0]).toEqual("object");
      expect(meta).toEqual({ layer: "resets" });
    }
    expect(resets.find(([name]) => name === "reset-heading")?.[1]).toEqual([{ font: "unset" }]);
    expect(resets.find(([name]) => name === "reset-list")?.[1]).toEqual([{ "list-style": "none" }]);
    // Checkbox and radio differ by radius, so the two names are not one output twice.
    const radiusOf = (name: string) => (resets.find(([entry]) => entry === name)![1] as { "border-radius": unknown }[])[0]["border-radius"];
    expect(radiusOf("reset-checkbox")).toEqual(0);
    expect(radiusOf("reset-radio")).toEqual("50%");
  });

  it("keeps the token-expansion shortcuts literal", () => {
    expect(shortcuts.filter(([, expansion]) => typeof expansion === "string")).toEqual([
      ["hstack", "d:flex flex-direction:row align-items:center"],
      ["vstack", "d:flex flex-direction:column"],
      ["centered", "d:flex align-items:center justify-content:center"],
      ["inline-centered", "d:inline-flex align-items:center justify-content:center"],
      ["transition-none", "transition-property:none transition-timing:ease transition-duration:150"],
      ["transition-all", "transition-property:all transition-timing:ease transition-duration:150"],
      ["transition-colors", "transition-property:colors transition-timing:ease transition-duration:150"],
      ["transition-opacity", "transition-property:opacity transition-timing:ease transition-duration:150"],
      ["transition-shadow", "transition-property:shadow transition-timing:ease transition-duration:150"],
      ["transition-transform", "transition-property:transform transition-timing:ease transition-duration:150"],
      ["truncate", "overflow:hidden text-overflow:ellipsis white-space:nowrap"],
      [
        "skeleton",
        `
      rd:1x
      border-style:none!
      bg-image:none!
      bg-clip:border-box!
      shadow:none!
      box-decoration-break:clone!
      text-color:transparent!
      outline-style:none!
      user-select:none!
      pointer-events:none!
      cursor:default!
      animation:skeleton!

      vis:hidden!@::after
      vis:hidden!@::before
      vis:hidden!@>*

      d:block@empty
      h:3x@empty

      rd-l:inherit@[:where(:first-child)]
      rd-r:inherit@[:where(:nth-last-child(2))]

      line-height:1@[:where([data-inline-skeleton])]
      font-family:sans@[:where([data-inline-skeleton])]
    `,
      ],
      [
        "chevron-up",
        "content:empty@::after d:inline-block@::after flex-shrink:0@::after w:2@::after h:2@::after transition-property:transform@::after transition-duration:200@::after transition:none@motion-reduce@::after border-style:solid@::after border-t-width:0@::after border-l-width:0@::after border-r-width:2@::after border-b-width:2@::after border-color:current@::after rotate:225@::after",
      ],
      [
        "chevron-down",
        "content:empty@::after d:inline-block@::after flex-shrink:0@::after w:2@::after h:2@::after transition-property:transform@::after transition-duration:200@::after transition:none@motion-reduce@::after border-style:solid@::after border-t-width:0@::after border-l-width:0@::after border-r-width:2@::after border-b-width:2@::after border-color:current@::after rotate:45@::after",
      ],
      [
        "chevron-left",
        "content:empty@::after d:inline-block@::after flex-shrink:0@::after w:2@::after h:2@::after transition-property:transform@::after transition-duration:200@::after transition:none@motion-reduce@::after border-style:solid@::after border-t-width:0@::after border-l-width:0@::after border-r-width:2@::after border-b-width:2@::after border-color:current@::after rotate:135@::after",
      ],
      [
        "chevron-right",
        "content:empty@::after d:inline-block@::after flex-shrink:0@::after w:2@::after h:2@::after transition-property:transform@::after transition-duration:200@::after transition:none@motion-reduce@::after border-style:solid@::after border-t-width:0@::after border-l-width:0@::after border-r-width:2@::after border-b-width:2@::after border-color:current@::after rotate:315@::after",
      ],
      ["triangle-up", "content:empty@::after d:inline-block@::after flex-shrink:0@::after w:2@::after h:2@::after transition-property:transform@::after transition-duration:200@::after transition:none@motion-reduce@::after bg-color:current@::after clip-path:[polygon(50%_0,100%_100%,0_100%)]@::after"],
      ["triangle-down", "content:empty@::after d:inline-block@::after flex-shrink:0@::after w:2@::after h:2@::after transition-property:transform@::after transition-duration:200@::after transition:none@motion-reduce@::after bg-color:current@::after clip-path:[polygon(0_0,100%_0,50%_100%)]@::after"],
      ["triangle-left", "content:empty@::after d:inline-block@::after flex-shrink:0@::after w:2@::after h:2@::after transition-property:transform@::after transition-duration:200@::after transition:none@motion-reduce@::after bg-color:current@::after clip-path:[polygon(0_50%,100%_0,100%_100%)]@::after"],
      ["triangle-right", "content:empty@::after d:inline-block@::after flex-shrink:0@::after w:2@::after h:2@::after transition-property:transform@::after transition-duration:200@::after transition:none@motion-reduce@::after bg-color:current@::after clip-path:[polygon(0_0,100%_50%,0_100%)]@::after"],
    ]);
  });

  assertMatched("code", []);
});
