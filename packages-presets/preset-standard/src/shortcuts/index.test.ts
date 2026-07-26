import { describe, expect, it } from "bun:test";
import { assertMatched } from "../../tests/testers";
import { shortcuts } from "./index";

describe("shortcuts", () => {
  it("uses bare class names for every official shortcut", () => {
    expect(shortcuts).toEqual([
      ["hstack", "d:flex flex-direction:row align-items:center"],
      ["vstack", "d:flex flex-direction:column"],
      ["center", "d:flex align-items:center justify-content:center"],
      ["inline-center", "d:inline-flex align-items:center justify-content:center"],
      ["truncate", "overflow:hidden text-overflow:ellipsis white-space:nowrap"],
      [
        "skeleton",
        `
      radius:1x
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

      radius-l:inherit@[:where(:first-child)]
      radius-r:inherit@[:where(:nth-last-child(2))]

      line-height:1@[:where([data-inline-skeleton])]
      font-family:sans@[:where([data-inline-skeleton])]
    `,
      ],
    ]);
  });

  assertMatched("code", []);
});
