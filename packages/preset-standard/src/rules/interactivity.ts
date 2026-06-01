import type { Rule } from "@teacss/core";
import * as constants from "../constants";
import { h, hyphenToSpace, makeStaticRules } from "../helpers";
import type { Theme } from "../types";

export const interactivity: Rule<Theme>[] = [
  ...makeStaticRules(["appearance"], { values: constants.appearanceValues }),
  // Arbitrary-value / css-var fallback: `appearance:[foo]` -> appearance:foo,
  // `appearance:$x` -> appearance:var(--x). Static enum values above win first
  // (exact rulesStaticMap match); this only runs when none matched.
  [
    /^appearance:(.+)$/,
    ([, v]) => {
      const value = h.bracket.cssvar(v);
      return value == null ? undefined : { appearance: value };
    },
    { autocomplete: "appearance:[]" },
  ],
  ...makeStaticRules(["color-scheme"], { values: constants.colorSchemeValues, valueMap: hyphenToSpace(["light-dark", "only-dark", "only-light"]) }),
  ...makeStaticRules(["cursor"], { values: constants.cursorValues }),
  ...makeStaticRules(["field-sizing"], { values: constants.fieldSizingValues }),
  ...makeStaticRules(["pointer-events"], { values: constants.pointerEventsValues }),
  ...makeStaticRules(["resize"], { values: constants.resizeValues, valueMap: { x: "horizontal", y: "vertical" } }),
  ...makeStaticRules(["scroll-behavior", "scroll"], { values: constants.scrollBehaviorValues }),
  ...makeStaticRules(["scroll-snap-align", "snap-align"], { values: constants.scrollSnapAlignValues }),
  ...makeStaticRules(["scroll-snap-stop", "snap-stop"], { values: constants.scrollSnapStopValues }),
  ...makeStaticRules(["touch-action"], { values: constants.touchActionValues }),
  ...makeStaticRules(["user-select"], { values: constants.userSelectValues }),
  ...makeStaticRules(["will-change"], { values: constants.willChangeValues, valueMap: { scroll: "scroll-position" } }),
  ...makeStaticRules(["contain"], { values: constants.containValues }),
];
