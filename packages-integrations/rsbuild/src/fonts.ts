import { posix } from "node:path";
import type { Rspack } from "@rsbuild/core";
import { bundledAssetName, collectBundledAssets } from "@teacss/runtime/internal/bundled-assets";

export class BundledFontsPlugin {
  apply(compiler: Rspack.Compiler): void {
    compiler.hooks.thisCompilation.tap("teacss-fonts", (compilation) => {
      compilation.hooks.processAssets.tap({ name: "teacss-fonts", stage: compiler.webpack.Compilation.PROCESS_ASSETS_STAGE_PRE_PROCESS }, () => {
        const { RawSource, ReplaceSource } = compiler.webpack.sources;
        for (const { name, source } of compilation.getAssets()) {
          if (!name.endsWith(".css")) continue;
          const occurrences = collectBundledAssets(source.source().toString());
          if (!occurrences.length) continue;
          const output = new ReplaceSource(source);
          for (const { start, end, asset } of occurrences) {
            const fileName = `teacss-fonts/${bundledAssetName(asset)}`;
            if (!compilation.getAsset(fileName)) compilation.emitAsset(fileName, new RawSource(Buffer.from(asset.bytes)), { immutable: true });
            output.replace(start, end - 1, `url(${JSON.stringify(`./${posix.relative(posix.dirname(name), fileName)}`)})`);
          }
          compilation.updateAsset(name, output);
        }
      });
    });
  }
}
