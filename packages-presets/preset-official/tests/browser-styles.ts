// Shared generated-CSS matrix for the existing, independently served fixtures.
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { transform } from "lightningcss";
import { presetOfficial } from "../src";

export async function browserStyles(markup: string) {
  const pages = new Map<string, string>();
  for (const preflight of [true, "on-demand", false] as const) {
    for (const layers of [false, true]) {
      const generator = await createGenerator<Theme>({ presets: [presetStandard({ preflight }) as unknown as Preset<Theme>, presetOfficial()], outputToCssLayers: layers });
      const { css } = await generator.generate(markup);
      for (const minify of [false, true]) {
        const query = `?preflight=${preflight}&layers=${Number(layers)}&minify=${Number(minify)}`;
        pages.set(query, minify ? transform({ filename: "fixture.css", code: Buffer.from(css), minify: true }).code.toString() : css);
      }
    }
  }
  return {
    routes: [...pages.keys()],
    css(query: URLSearchParams) {
      const key = `?preflight=${query.get("preflight") ?? true}&layers=${query.get("layers") ?? 0}&minify=${query.get("minify") ?? 0}`;
      return pages.get(key) ?? pages.values().next().value!;
    },
    // A consumer disabling preflight supplies spacing itself. Other modes use
    // the generated root declaration, so this fixture tests --scaling directly.
    baseline(query: URLSearchParams) {
      return query.get("preflight") === "false" ? "html{--spacing:calc(.25rem * var(--scaling,1))}" : "";
    },
  };
}
