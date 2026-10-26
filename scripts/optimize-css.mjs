// Lightning CSS pass for script-side checks of a processed CSS entry: the same
// targets, easing guard and `all: var(...)` workaround the build adapters apply.
import { prepareEasingStylesheet } from "@teacss/directives/internal/easing";
import { Features, transform } from "lightningcss";

const version = (major) => major << 16;
const DEFAULT_TARGETS = { safari: version(14), chrome: version(90), firefox: version(88), edge: version(90) };
const variableAllDeclarationRE = /(^|[;{])((?:\s|\/\*[\s\S]*?\*\/)*)all((?:\s|\/\*[\s\S]*?\*\/)*):((?:\s|\/\*[\s\S]*?\*\/)*)(?=(?:var|env)\()/gi;

/** Work around Lightning CSS rejecting valid substitution functions on `all`. */
function protectVariableAllDeclarations(css) {
  let placeholder = "--teacss-optimized-all";
  while (css.includes(placeholder)) placeholder += "-x";
  const protectedCss = css.replace(variableAllDeclarationRE, (_match, boundary, before, between, after) => `${boundary}${before}${placeholder}${between}:${after}`);
  return { css: protectedCss, restore: (output) => output.replaceAll(placeholder, "all") };
}

export function optimizeCss(css, { minify = true } = {}) {
  const protectedAll = protectVariableAllDeclarations(prepareEasingStylesheet(css));
  const out = transform({
    filename: "teacss.css",
    code: Buffer.from(protectedAll.css),
    minify,
    errorRecovery: true,
    targets: DEFAULT_TARGETS,
    // Lightning CSS's :lang() approximation loses explicit and nested dir.
    exclude: Features.DirSelector,
  });
  return { css: protectedAll.restore(out.code.toString()), skipped: out.warnings?.length ?? 0 };
}
