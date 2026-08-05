import { describe, expect, it } from "bun:test";
import { assertMatched, assertMerge, assertShortcut, testerPromise } from "../../tests/testers";

const SKELETON_KEYFRAMES = "@keyframes skeleton{from{background-color:var(--color-gray-200)}to{background-color:var(--color-gray-300)}}";
const SKELETON_CSS = `.skeleton:empty{height:var(--spacing-3x);display:block;}.skeleton > *,.skeleton::after,.skeleton::before{visibility:hidden !important;}.skeleton{box-decoration-break:clone !important;}.skeleton:where([data-inline-skeleton]){font-family:var(--font-family-sans);line-height:1;}.skeleton{color:transparent !important;background-clip:border-box !important;background-image:none !important;border-style:none !important;border-radius:var(--radius-1x);}.skeleton:where(:first-child){border-top-left-radius:inherit;border-bottom-left-radius:inherit;}.skeleton:where(:nth-last-child(2)){border-top-right-radius:inherit;border-bottom-right-radius:inherit;}.skeleton{outline-style:none !important;--T-shadow:0 0 var(--T-shadow-color, rgb(0 0 0 / 0)) !important;box-shadow:var(--T-inset-shadow, 0 0 #0000), var(--T-inset-shadow-outline-shadow, 0 0 #0000), var(--T-shadow-outline-shadow, 0 0 #0000), var(--T-shadow, 0 0 #0000) !important;animation:skeleton 1000ms ease-in-out infinite alternate-reverse !important;}${SKELETON_KEYFRAMES}.skeleton{cursor:default !important;pointer-events:none !important;user-select:none !important;}`;

describe("skeleton", () => {
  assertShortcut("skeleton", SKELETON_CSS);

  it("keeps explicit utilities in the later utilities layer", async () => {
    const result = await (await testerPromise).generate("skeleton pointer-events:auto cursor:pointer");

    expect(result.getLayer("shortcuts")).toEqual(SKELETON_CSS);
    expect(result.getLayer("utilities")).toEqual(".cursor\\:pointer{cursor:pointer;}.pointer-events\\:auto{pointer-events:auto;}");
  });

  it("keeps its generated keyframes top-level and unconditional under outer conditions and importance", async () => {
    const conditioned = (await (await testerPromise).generate("skeleton@hover")).getLayer("shortcuts") ?? "";
    const responsive = (await (await testerPromise).generate("skeleton@md")).getLayer("shortcuts") ?? "";
    const important = (await (await testerPromise).generate("skeleton!")).getLayer("shortcuts") ?? "";
    const beforeResponsiveKeyframes = responsive.slice(0, responsive.indexOf(SKELETON_KEYFRAMES));

    expect(conditioned.includes(".skeleton\\@hover:hover > *")).toEqual(true);
    expect(conditioned.includes(SKELETON_KEYFRAMES)).toEqual(true);
    expect(responsive.includes("@media (min-width: 1024px){.skeleton\\@md:empty")).toEqual(true);
    expect(responsive.includes(SKELETON_KEYFRAMES)).toEqual(true);
    expect(beforeResponsiveKeyframes.match(/{/g)?.length ?? 0).toEqual(beforeResponsiveKeyframes.match(/}/g)?.length ?? 0);
    expect(important.includes("border-radius:var(--radius-1x) !important;")).toEqual(true);
    expect(important.includes(SKELETON_KEYFRAMES)).toEqual(true);
  });

  assertMerge(["skeleton", "skeleton"], "skeleton");
  assertMerge(["skeleton", "pointer-events:auto"], "skeleton pointer-events:auto");
  assertMerge(["pointer-events:auto", "skeleton"], "pointer-events:auto skeleton");
  assertMerge(["skeleton@hover", "skeleton"], "skeleton@hover skeleton");
  assertMerge(["skeleton!", "skeleton"], "skeleton!");

  assertMatched("rounded-1x", []);
  assertMatched("after:!vis-hidden", []);
  assertMatched("children:!vis-hidden", []);
  assertMatched("skeleton:sm", []);
});
