import { describe, expect, it } from "bun:test";
import { assertMatched, assertMerge, assertShortcut, testerPromise } from "../../tests/testers";

/** The mark, with only the rotation and the host selector left to fill in. */
function chevronCSS(selector: string, rotation: number, important = ""): string {
  const mark = `width:calc(var(--spacing) * 2)${important};height:calc(var(--spacing) * 2)${important};display:inline-block${important};flex-shrink:0${important};content:""${important};border-top-width:0px${important};border-left-width:0px${important};border-right-width:2px${important};border-bottom-width:2px${important};border-style:solid${important};border-color:currentColor${important};rotate:${rotation}deg${important};transition-property:transform, translate, scale, rotate${important};transition-duration:200ms${important};`;
  return `${selector}::after{${mark}}@media (prefers-reduced-motion: reduce){${selector}::after{transition:none${important};}}`;
}

describe("chevron", () => {
  // A square showing only its right and bottom borders points its corner
  // south-east at rest, and `rotate` turns clockwise from there.
  assertShortcut("chevron-down", chevronCSS(".chevron-down", 45));
  assertShortcut("chevron-left", chevronCSS(".chevron-left", 135));
  assertShortcut("chevron-up", chevronCSS(".chevron-up", 225));
  assertShortcut("chevron-right", chevronCSS(".chevron-right", 315));

  assertShortcut("chevron-right@hover", chevronCSS(".chevron-right\\@hover:hover", 315));
  assertShortcut("chevron-down!", chevronCSS(".chevron-down\\!", 45, " !important"));

  it("sizes the mark on an ordinary inline host, not only inside a flex row", async () => {
    // The reference this follows leaves `display` off because its host is
    // always a flex container. Width and height do nothing on an inline box.
    const result = await (await testerPromise).generate("chevron-right");

    expect(result.getLayer("shortcuts")).toContain("display:inline-block;");
  });

  it("keeps explicit utilities in the later utilities layer", async () => {
    const result = await (await testerPromise).generate("chevron-down opacity:80 m-e:1");

    expect(result.getLayer("shortcuts")).toEqual(chevronCSS(".chevron-down", 45));
    expect(result.getLayer("utilities")).toEqual(".m-e\\:1{margin-inline-end:calc(var(--spacing) * 1);}.opacity\\:80{opacity:80%;}");
  });

  // One direction per element: the mark is a single `::after`.
  assertMerge(["chevron-up", "chevron-down"], "chevron-down");
  assertMerge(["chevron-left", "chevron-right"], "chevron-right");
  assertMerge(["chevron-right", "chevron-up"], "chevron-up");
  assertMerge(["chevron-up", "chevron-up"], "chevron-up");
  assertMerge(["chevron-up!", "chevron-down"], "chevron-up!");
  assertMerge(["chevron-right@hover", "chevron-left"], "chevron-right@hover chevron-left");
  assertMerge(["chevron-down", "hstack"], "chevron-down hstack");
  assertMerge(["chevron-down", "rotate:0"], "chevron-down rotate:0");

  assertMatched("chevron", []);
  assertMatched("chevron-upward", []);
  assertMatched("chevron:up", []);
  assertMatched("chevron-up:45", []);
});
