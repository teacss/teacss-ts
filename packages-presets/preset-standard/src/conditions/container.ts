/**
 * Container-query conditions for the `@` condition axis.
 *
 * The `container-` prefix distinguishes container queries from viewport
 * breakpoints such as bare `@sm`. Values come from the preset's `containers`
 * option merged over `DEFAULT_CONTAINERS` (the `theme.container` key is the
 * unrelated `1c…9c` sizing scale). Each produces an `@container` at-rule
 * `parent` wrapper:
 *   container-sm          -> @container (min-width: <value>)
 *   container-max-sm      -> @container (max-width: <value>)
 *   container-min-[475px] -> @container (min-width: 475px)
 *   container-sm/sidebar  -> @container sidebar (min-width: <value>)  (named container)
 */

import type { ConditionResolver, ParsedCondition, ResolvedCondition } from "@teacss/core";
import { getOwn, h } from "@teacss/rule-helpers";
import { findFirstTopLevelDelimiter } from "@teacss/rule-helpers/css-syntax";
import { isCssLengthValue, normalizedCssIdentifier } from "@teacss/rule-helpers/css-value-syntax";
import { decodeConditionBracket } from "./bracket-value";
import { type ContainerMap, DEFAULT_CONTAINERS } from "./vocabulary";

export { type ContainerMap, DEFAULT_CONTAINERS } from "./vocabulary";

const reservedContainerNames = new Set(["none", "and", "or", "not"]);

/** Build an `@container [name] (feature: value)` parent. */
function atContainer(name: string, feature: "min-width" | "max-width", value: string): string {
  return `@container ${name ? `${name} ` : ""}(${feature}: ${value})`;
}

/** Create the container resolver bound to a container-size map. */
export function createContainerConditionResolver(containers: ContainerMap = DEFAULT_CONTAINERS): ConditionResolver {
  return (cond: ParsedCondition): ResolvedCondition | undefined => {
    if (cond.kind !== "named") return undefined;
    if (!cond.value.startsWith("container-")) return undefined;

    let rest = cond.value.slice("container-".length);

    // optional /name for a named container query
    let name = "";
    const slash = findFirstTopLevelDelimiter(rest, "/");
    if (slash !== -1) {
      name = rest.slice(slash + 1);
      rest = rest.slice(0, slash);
      if (h.customIdent(name) == null || reservedContainerNames.has(normalizedCssIdentifier(name))) return undefined;
    }

    // arbitrary: container-min-[475px] / container-max-[475px]
    for (const kind of ["min", "max"] as const) {
      if (!rest.startsWith(`${kind}-[`)) continue;
      const size = decodeConditionBracket(rest.slice(kind.length + 1));
      return size != null && isCssLengthValue(size.trim()) ? { parent: atContainer(name, kind === "min" ? "min-width" : "max-width", size) } : undefined;
    }

    // container-max-<name>
    if (rest.startsWith("max-")) {
      const size = getOwn(containers, rest.slice(4));
      if (size && isCssLengthValue(size.trim())) return { parent: atContainer(name, "max-width", size) };
      return undefined;
    }

    // container-<name> = min-width
    const size = getOwn(containers, rest);
    if (size && isCssLengthValue(size.trim())) return { parent: atContainer(name, "min-width", size) };

    return undefined;
  };
}
