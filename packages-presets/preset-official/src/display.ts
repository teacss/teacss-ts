import { hasScopePlaceholder, type Variant } from "@teacss/core";
import type { Theme } from "@teacss/preset-standard";
import { splitTopLevelCommas } from "@teacss/rule-helpers/css-syntax";

const marker = "--teacss-official-display:";

/** Keep the Standard display rule and guard its final element target. */
export const elementDisplay = (value: string, conditions = "") => `${marker}d:${value}${conditions}`;

export const elementDisplayVariant: Variant<Theme> = {
  name: "official-element-display",
  match(matcher) {
    if (!matcher.startsWith(`${marker}d:`)) return;
    return {
      matcher: matcher.slice(marker.length),
      order: -1,
      handle(input, next) {
        const result = next(input);
        if (result.pseudo) return result;
        return {
          ...result,
          prefix: "",
          selector: splitTopLevelCommas(`${result.prefix}${result.selector}`, { trim: false })
            // Scope the whole branch inside :is(), including relationship owners.
            .map((branch) => `:is( ${hasScopePlaceholder(` ${branch}`) ? branch : `$$ ${branch}`} ):where(:not([hidden]))`)
            .join(","),
        };
      },
    };
  },
};
