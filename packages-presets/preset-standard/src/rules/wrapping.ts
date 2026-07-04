import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

export const wrapping: Rule<Theme>[] = [
  ...makeStaticRules("shape-outside", constants.shapeOutsideValues),
  [/^shape-outside:(.+)$/, ([, v]) => ({ "shape-outside": h.bracket.cssvar.none.global(v) }), { autocomplete: ["shape-outside:(none|margin-box|border-box|padding-box|content-box)", "shape-outside:[circle(50%)]"] }],
  ...makeStaticRules("shape-inside", constants.shapeInsideValues),
  [/^shape-inside:(.+)$/, ([, v]) => ({ "shape-inside": h.bracket.cssvar.global(v) }), { autocomplete: ["shape-inside:(auto|outside-shape|display)", "shape-inside:[circle(50%)]"] }],
  [/^shape-margin:(.+)$/, ([, v]) => ({ "shape-margin": h.bracket.cssvar.global.rem(v) }), { autocomplete: "shape-margin:<num>" }],
  [/^shape-image-threshold:(.+)$/, ([, v]) => ({ "shape-image-threshold": h.bracket.cssvar.global.number(v) ?? v }), { autocomplete: "shape-image-threshold:<num>" }],
  ...makeStaticRules("border-boundary", constants.borderBoundaryValues),
  [/^border-boundary:(.+)$/, ([, v]) => ({ "border-boundary": h.bracket.cssvar.global(v) }), { autocomplete: ["border-boundary:none", "border-boundary:parent", "border-boundary:display"] }],
  ...makeStaticRules("wrap-flow", constants.wrapFlowValues),
  [/^wrap-flow:(.+)$/, ([, v]) => ({ "wrap-flow": h.bracket.cssvar.global(v) }), { autocomplete: ["wrap-flow:(auto|both|start|end|minimum|maximum|clear)", "wrap-flow:[]"] }],
  ...makeStaticRules("wrap-through", constants.wrapThroughValues),
  [/^wrap-through:(.+)$/, ([, v]) => ({ "wrap-through": h.bracket.cssvar.global(v) }), { autocomplete: ["wrap-through:(wrap|none)", "wrap-through:[]"] }],
];
