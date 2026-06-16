import type { TeacssGenerator } from "@teacss/core";
import { calcMaxWidthBySize } from "@teacss/rule-helpers";
import type { Root } from "postcss";

export async function parseScreen(root: Root, generator: TeacssGenerator, directiveName: string) {
  // @ts-expect-error types
  root.walkAtRules(directiveName, async (rule) => {
    let breakpointName = "";
    let prefix = "";

    if (rule.params) breakpointName = rule.params.trim();

    if (!breakpointName) return;

    const match = breakpointName.match(/^(?:(lt|at)-)?(\w+)$/);
    if (match) {
      prefix = match[1];
      breakpointName = match[2];
    }

    const resolveBreakpoints = () => {
      const key = "breakpoints";
      const breakpoints = generator.config.theme[key as keyof typeof generator.config.theme] as Record<string, string> | undefined;

      return breakpoints
        ? Object.entries(breakpoints)
            .sort((a, b) => Number.parseInt(a[1].replace(/[a-z]+/gi, ""), 10) - Number.parseInt(b[1].replace(/[a-z]+/gi, ""), 10))
            .map(([point, size]) => ({ point, size }))
        : undefined;
    };
    const variantEntries: Array<[string, string, number]> = (resolveBreakpoints() ?? []).map(({ point, size }, idx) => [point, size, idx]);
    const generateMediaQuery = (breakpointName: string, prefix?: string) => {
      const [, size, idx] = variantEntries.find((i) => i[0] === breakpointName)!;
      if (prefix) {
        if (prefix === "lt") return `(max-width: ${calcMaxWidthBySize(size)})`;
        else if (prefix === "at") return `(min-width: ${size})${variantEntries[idx + 1] ? ` and (max-width: ${calcMaxWidthBySize(variantEntries[idx + 1][1])})` : ""}`;
        else throw new Error(`breakpoint variant not supported: ${prefix}`);
      }
      return `(min-width: ${size})`;
    };

    if (!variantEntries.some((i) => i[0] === breakpointName)) throw new Error(`breakpoint ${breakpointName} not found`);

    rule.name = "media";
    rule.params = `${generateMediaQuery(breakpointName, prefix)}`;
  });
}
