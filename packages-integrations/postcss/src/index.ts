// This entry is emitted in both module formats; the implementation is ESM-only.

import { enableNodeCompileCache } from "@teacss/runtime/internal/compile-cache";
import type { Result, Root } from "postcss";
import type { TeacssPostcssPluginOptions } from "./types";

export * from "./types";

// Before the dynamic import below, so Node's compile cache covers the whole
// lazily loaded implementation graph.
enableNodeCompileCache();

export function pluginTeacss(options: TeacssPostcssPluginOptions = {}) {
  let promise: Promise<(root: Root, result: Result) => Promise<void>> | undefined;

  return {
    postcssPlugin: options.directiveMap?.teacss || "teacss",
    plugins: [
      async (root: Root, result: Result) => {
        if (!promise) promise = import("@teacss/postcss/esm").then((r) => r.createPlugin(options));
        return await (await promise)(root, result);
      },
    ],
  };
}

// PostCSS recognizes a plugin by this marker.
pluginTeacss.postcss = true;

// String-form plugin references (`plugins: { "@teacss/postcss": {} }`) load
// the package by name and call its default export; Next.js and other workers
// that serialize the PostCSS config depend on this.
export default pluginTeacss;
