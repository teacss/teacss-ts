import { expect, it } from "bun:test";
import type { EncodedSourceMap } from "@jridgewell/remapping";
import MagicString from "magic-string";
import easingLoader from "./easing-loader";

it("composes easing edits with the preceding preprocessor map", () => {
  const source = ".a{animation-timing-function:cubic-bezier(calc(-1),-2,calc(2),3);color:red}";
  const inputMap = new MagicString(source).generateMap({ source: "source.scss", hires: true, includeContent: true }) as EncodedSourceMap;
  let output = "";
  let map: EncodedSourceMap | undefined;
  easingLoader.call(
    {
      resourcePath: "source.css",
      sourceMap: true,
      callback(error, code, sourceMap) {
        expect(error).toBeNull();
        output = code;
        map = sourceMap as EncodedSourceMap;
      },
    },
    source,
    inputMap,
  );
  expect(output).toContain("cubic-bezier(clamp(0,calc(-1),1),-2,clamp(0,calc(2),1),3)");
  expect(output).toContain(";color:red}");
  expect(map?.sources).toEqual(["source.scss"]);
  expect(map?.sourcesContent).toEqual([source]);
  expect(map?.mappings).not.toBe(inputMap.mappings);
});

it("retains untouched CSS and its source map", () => {
  const source = '.a{--curve:cubic-bezier(calc(-1),-2,calc(2),3);content:"cubic-bezier(calc(-1),0,1,1)"}';
  const inputMap = new MagicString(source).generateMap({ source: "source.scss", hires: true }) as EncodedSourceMap;
  easingLoader.call(
    {
      resourcePath: "source.css",
      sourceMap: true,
      callback(error, code, map) {
        expect(error).toBeNull();
        expect(code).toBe(source);
        expect(map).toBe(inputMap);
      },
    },
    source,
    inputMap,
  );
});

it("preserves loader metadata while invalidating an AST after changing its source", () => {
  const metadata = { ast: { type: "postcss", root: "original tree" }, marker: "preserve" };
  easingLoader.call(
    {
      resourcePath: "source.css",
      callback(error, code, _map, additionalData) {
        expect(error).toBeNull();
        expect(code).toContain("clamp(0,calc(-1),1)");
        expect(additionalData).toEqual({ ast: undefined, marker: "preserve" });
        expect(metadata.ast.root).toBe("original tree");
      },
    },
    ".a{animation-timing-function:cubic-bezier(calc(-1),0,1,1)}",
    undefined,
    metadata,
  );
});
