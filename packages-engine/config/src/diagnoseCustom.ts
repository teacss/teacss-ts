import { COLOR_STEPS } from "./color-steps";
import { buildNamespaces, classifyCustomVar, customToTheme, hasBaseThemeValue } from "./customToTheme";
import { parseCustomPrelude } from "./parseEntry";
import { scanCustomBlocks } from "./scanCustom";

export interface CustomDiagnostic {
  /** The custom-property name (`--colour-brand-500`), or the raw prelude for a block-level diagnostic. */
  property: string;
  /** Offset range of the property name (or the at-rule header) in the source (for mapping to an editor range). */
  start: number;
  end: number;
  reason: "unknown-prefix" | "illegal-color-step" | "undeclared-theme-variable" | "invalid-theme-prelude";
  message: string;
}

const PALETTE_STEPS = COLOR_STEPS.join(" ");

function messageFor(property: string, reason: CustomDiagnostic["reason"]): string {
  switch (reason) {
    case "unknown-prefix":
      return `@custom var "${property}" matches no theme namespace — not registered (emitted as a plain :root var).`;
    case "illegal-color-step":
      return `@custom var "${property}" has an illegal color step — palette steps are ${PALETTE_STEPS}.`;
    case "undeclared-theme-variable":
      return `@custom theme var "${property}" overrides no declared base value — not registered. Declare it in the preset theme or a base @custom block first.`;
    case "invalid-theme-prelude":
      return `@custom prelude "${property}" is not a theme declaration — use \`@custom theme <name> {}\` or \`@custom theme <name> dark {}\` with a kebab-case name (\`dark\`/\`light\` reserved). The block registers nothing.`;
  }
}

/**
 * Position-aware `@custom` diagnostics: for every `--x` declaration inside a
 * `@custom {}` block that won't register (unknown namespace prefix, or an
 * illegal color step), return its source range + a message. An invalid
 * `theme …` prelude reports one block-level diagnostic instead of scanning
 * its dead declarations. Passing the generator's resolved `baseTheme` also
 * turns on the theme-variant contract: a variant declaration overriding no
 * declared base value (resolved theme, or a base block in the same css — so
 * unsaved edits count) reports `undeclared-theme-variable`.
 * `themeKeys` are the scale-namespace keys of the resolved preset theme.
 *
 * Shares the classification with `customToTheme`, so the editor and the build
 * agree on what registers. Pure: offsets in, no I/O — the caller maps offsets
 * to an editor `Range`.
 */
export function diagnoseCustom(css: string, themeKeys: string[], baseTheme?: Record<string, unknown>): CustomDiagnostic[] {
  const namespaces = buildNamespaces(themeKeys);
  const out: CustomDiagnostic[] = [];
  const blocks = scanCustomBlocks(css);

  // The base-block patch from this same css: its declarations count as
  // declared for the variant contract, saved or not.
  const baseSources = baseTheme
    ? [
        baseTheme,
        customToTheme(
          blocks.filter((block) => parseCustomPrelude(block.mode).kind === "base").map((block) => ({ declarations: block.declarations })),
          themeKeys,
        ).theme,
      ]
    : undefined;

  for (const block of blocks) {
    const prelude = parseCustomPrelude(block.mode);
    if (prelude.kind === "invalid") {
      out.push({ property: block.mode!, start: block.start, end: block.open, reason: "invalid-theme-prelude", message: messageFor(block.mode!, "invalid-theme-prelude") });
      continue;
    }

    for (const decl of block.declarations) {
      const { property, start, end } = decl;
      const c = classifyCustomVar(property.slice(2), namespaces);
      if (!c.ok) {
        out.push({ property, start, end, reason: c.reason, message: messageFor(property, c.reason) });
        continue;
      }
      if (prelude.kind === "theme" && baseSources && !hasBaseThemeValue(c, baseSources)) {
        out.push({ property, start, end, reason: "undeclared-theme-variable", message: messageFor(property, "undeclared-theme-variable") });
      }
    }
  }

  return out;
}
