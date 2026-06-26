import { buildNamespaces, classifyCustomVar } from "./customToTheme";

export interface CustomDiagnostic {
  /** The custom-property name, e.g. `--colour-brand-500`. */
  property: string;
  /** Offset range of the property name in the source (for mapping to an editor range). */
  start: number;
  end: number;
  reason: "unknown-prefix" | "illegal-color-step";
  message: string;
}

const PALETTE_STEPS = "100 150 200 300 400 500 600 700 800 850 900 950";

function messageFor(property: string, reason: CustomDiagnostic["reason"]): string {
  return reason === "unknown-prefix" ? `@custom var "${property}" matches no theme namespace — not registered (emitted as a plain :root var).` : `@custom var "${property}" has an illegal color step — palette steps are ${PALETTE_STEPS}.`;
}

// `@custom` / `@custom <mode>` blocks. The negative lookahead avoids matching
// `@custom-media` / `@custom-selector`. Custom-property values never contain `}`,
// so `[^}]*` safely captures the block body without a CSS parser — keeping this
// (and thus the LSP) free of css-tree, which doesn't bundle cleanly.
const BLOCK_RE = /@custom(?![\w-])[^{]*\{([^}]*)\}/g;
const DECL_RE = /(--[A-Za-z0-9-]+)\s*:/g;

/**
 * Position-aware `@custom` diagnostics: for every `--x` declaration inside a
 * `@custom {}` block that won't register (unknown namespace prefix, or an
 * illegal color step — decision 11), return its source range + a message.
 * `themeKeys` are the scale-namespace keys of the resolved preset theme.
 *
 * Shares the classification with `customToTheme`, so the editor and the build
 * agree on what registers. Pure: offsets in, no I/O — the caller maps offsets
 * to an editor `Range`.
 */
export function diagnoseCustom(css: string, themeKeys: string[]): CustomDiagnostic[] {
  const namespaces = buildNamespaces(themeKeys);
  const out: CustomDiagnostic[] = [];

  for (const block of css.matchAll(BLOCK_RE)) {
    const body = block[1];
    const bodyStart = (block.index ?? 0) + block[0].indexOf("{") + 1;

    for (const decl of body.matchAll(DECL_RE)) {
      const property = decl[1];
      const c = classifyCustomVar(property.slice(2), namespaces);
      if (c.ok) continue;

      const start = bodyStart + (decl.index ?? 0);
      out.push({ property, start, end: start + property.length, reason: c.reason, message: messageFor(property, c.reason) });
    }
  }

  return out;
}
