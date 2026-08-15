import { describe, expect, it } from "bun:test";
import { assertMatched, assertMerge, assertShortcut, testerPromise } from "../../tests/testers";

/** What both families share, with only the host selector and importance to fill in. */
function box(important: string): string {
  return `width:calc(var(--spacing) * 2)${important};height:calc(var(--spacing) * 2)${important};display:inline-block${important};flex-shrink:0${important};content:""${important};`;
}

function motion(selector: string, important: string): string {
  return `transition-property:transform, translate, scale, rotate${important};transition-duration:200ms${important};}@media (prefers-reduced-motion: reduce){${selector}::after{transition:none${important};}}`;
}

function chevronCSS(selector: string, rotation: number, important = ""): string {
  return `${selector}::after{${box(important)}border-top-width:0px${important};border-left-width:0px${important};border-right-width:2px${important};border-bottom-width:2px${important};border-style:solid${important};border-color:currentColor${important};rotate:${rotation}deg${important};${motion(selector, important)}`;
}

function triangleCSS(selector: string, polygon: string, important = ""): string {
  return `${selector}::after{${box(important)}background-color:currentColor${important};clip-path:polygon(${polygon})${important};${motion(selector, important)}`;
}

describe("arrow", () => {
  // A square showing only its right and bottom borders points its corner
  // south-east at rest, and `rotate` turns clockwise from there.
  assertShortcut("chevron-down", chevronCSS(".chevron-down", 45));
  assertShortcut("chevron-left", chevronCSS(".chevron-left", 135));
  assertShortcut("chevron-up", chevronCSS(".chevron-up", 225));
  assertShortcut("chevron-right", chevronCSS(".chevron-right", 315));

  assertShortcut("triangle-up", triangleCSS(".triangle-up", "50% 0,100% 100%,0 100%"));
  assertShortcut("triangle-down", triangleCSS(".triangle-down", "0 0,100% 0,50% 100%"));
  assertShortcut("triangle-left", triangleCSS(".triangle-left", "0 50%,100% 0,100% 100%"));
  assertShortcut("triangle-right", triangleCSS(".triangle-right", "0 0,100% 50%,0 100%"));

  assertShortcut("chevron-right@hover", chevronCSS(".chevron-right\\@hover:hover", 315));
  assertShortcut("chevron-down!", chevronCSS(".chevron-down\\!", 45, " !important"));
  assertShortcut("triangle-right@hover", triangleCSS(".triangle-right\\@hover:hover", "0 0,100% 50%,0 100%"));
  assertShortcut("triangle-up!", triangleCSS(".triangle-up\\!", "50% 0,100% 100%,0 100%", " !important"));

  it("sizes the mark on an ordinary inline host, not only inside a flex row", async () => {
    // The reference this follows leaves `display` off because its host is
    // always a flex container. Width and height do nothing on an inline box.
    const result = await (await testerPromise).generate("chevron-right triangle-right");

    // Equal rule bodies share one selector list, so both marks land on the same
    // `display` rule rather than on two of them.
    expect(result.getLayer("shortcuts")).toContain(".chevron-right::after,.triangle-right::after{display:inline-block;}");
  });

  it("keeps explicit utilities in the later utilities layer", async () => {
    const result = await (await testerPromise).generate("triangle-down opacity:80 m-e:1");

    expect(result.getLayer("shortcuts")).toEqual(triangleCSS(".triangle-down", "0 0,100% 0,50% 100%"));
    expect(result.getLayer("utilities")).toEqual(".m-e\\:1{margin-inline-end:calc(var(--spacing) * 1);}.opacity\\:80{opacity:80%;}");
  });

  // One mark per element: both families own the same `::after`.
  assertMerge(["chevron-up", "chevron-down"], "chevron-down");
  assertMerge(["triangle-up", "triangle-down"], "triangle-down");
  assertMerge(["chevron-right", "triangle-right"], "triangle-right");
  assertMerge(["triangle-left", "chevron-left"], "chevron-left");
  assertMerge(["triangle-up", "triangle-up"], "triangle-up");
  assertMerge(["triangle-up!", "chevron-down"], "triangle-up!");
  assertMerge(["chevron-right@hover", "triangle-left"], "chevron-right@hover triangle-left");
  assertMerge(["triangle-down", "hstack"], "triangle-down hstack");
  assertMerge(["triangle-down", "rotate:0"], "triangle-down rotate:0");

  assertMatched("chevron", []);
  assertMatched("triangle", []);
  assertMatched("triangle-upward", []);
  assertMatched("triangle:up", []);
  assertMatched("chevron-up:45", []);
});
