import remapping, { type EncodedSourceMap } from "@jridgewell/remapping";
import { prepareEasingCss } from "@teacss/directives/internal/easing";
import MagicString from "magic-string";

interface LoaderContext {
  resourcePath: string;
  sourceMap?: boolean;
  callback(error: Error | null, code: string, map?: EncodedSourceMap | string, additionalData?: unknown): void;
}

/** Preserve calculated easing ranges before Rsbuild's native CSS optimizer. */
export default function easingLoader(this: LoaderContext, source: string, inputMap?: EncodedSourceMap | string, additionalData?: unknown): void {
  const code = new MagicString(source);
  prepareEasingCss(code);
  if (!code.hasChanged()) {
    this.callback(null, source, inputMap, additionalData);
    return;
  }
  let map: EncodedSourceMap | undefined;
  if (this.sourceMap) {
    const generated = code.generateMap({ hires: true, includeContent: true, source: this.resourcePath }) as EncodedSourceMap;
    map = inputMap ? (remapping([generated, inputMap], () => null) as EncodedSourceMap) : generated;
  }
  // css-loader can reuse a PostCSS AST supplied by the preceding loader.
  // That tree still contains the unguarded declaration after this text edit.
  const metadata = additionalData && typeof additionalData === "object" && "ast" in additionalData ? { ...additionalData, ast: undefined } : additionalData;
  this.callback(null, code.toString(), map, metadata);
}
