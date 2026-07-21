/**
 * Container-query conditions for the `@` condition axis.
 *
 * The `container-` prefix distinguishes container queries from viewport
 * breakpoints such as bare `@sm`. Values come from `theme.container`. Each
 * produces an `@container` at-rule `parent` wrapper:
 *   container-sm          -> @container (min-width: <value>)
 *   container-max-sm      -> @container (max-width: <value>)
 *   container-min-[475px] -> @container (min-width: 475px)
 *   container-sm/sidebar  -> @container sidebar (min-width: <value>)  (named container)
 */

import type { ConditionResolver, ParsedCondition, ResolvedCondition } from "@teacss/core";
import { getOwn } from "@teacss/rule-helpers";

export type ContainerMap = Record<string, string>;

/** Default container sizes (mirrors `theme.container`). */
export const DEFAULT_CONTAINERS: ContainerMap = {
  sm: "24rem",
  md: "28rem",
  lg: "32rem",
  xl: "36rem",
  "2xl": "42rem",
};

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
    const slash = rest.indexOf("/");
    if (slash !== -1) {
      name = rest.slice(slash + 1);
      rest = rest.slice(0, slash);
    }

    // arbitrary: container-min-[475px] / container-max-[475px]
    const arb = rest.match(/^(min|max)-\[([^\]]*)\]$/);
    if (arb) {
      return { parent: atContainer(name, arb[1] === "min" ? "min-width" : "max-width", arb[2]) };
    }

    // container-max-<name>
    if (rest.startsWith("max-")) {
      const size = getOwn(containers, rest.slice(4));
      if (size) return { parent: atContainer(name, "max-width", size) };
      return undefined;
    }

    // container-<name> = min-width
    const size = getOwn(containers, rest);
    if (size) return { parent: atContainer(name, "min-width", size) };

    return undefined;
  };
}

/** Default container resolver. */
export const containerConditionResolver: ConditionResolver = createContainerConditionResolver();
