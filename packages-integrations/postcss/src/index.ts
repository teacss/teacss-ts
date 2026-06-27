// This file will be compile to dual formats, while the rest of files are ESM-only.

import type { Result, Root } from "postcss";
import type { TeacssPostcssPluginOptions } from "./types";

export * from "./types";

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
