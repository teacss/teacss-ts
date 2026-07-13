import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { OffsetAnchorDemo, OffsetDistanceDemo, OffsetPathDemo, OffsetPositionDemo, OffsetRotateDemo } from "../transforms/TransformsDemo";

describe("motion path stories", () => {
  it("keeps all five properties inspectable in stable static path scenes", () => {
    const pathHtml = renderToStaticMarkup(<OffsetPathDemo />);
    const distanceHtml = renderToStaticMarkup(<OffsetDistanceDemo />);
    const rotateHtml = renderToStaticMarkup(<OffsetRotateDemo />);
    const anchorHtml = renderToStaticMarkup(<OffsetAnchorDemo />);
    const positionHtml = renderToStaticMarkup(<OffsetPositionDemo />);

    expect(pathHtml.includes("offset-path:border-box offset-distance:50%")).toEqual(true);
    expect(distanceHtml.includes("offset-distance:[10px]")).toEqual(true);
    expect(rotateHtml.includes("offset-rotate:[auto_90deg]")).toEqual(true);
    expect(anchorHtml.includes("offset-anchor:[top_left]")).toEqual(true);
    expect(positionHtml.includes("offset-position:[top_left]")).toEqual(true);
    expect(pathHtml.includes("animation:")).toEqual(false);
    expect(distanceHtml.includes("animation:")).toEqual(false);
    expect(rotateHtml.includes("animation:")).toEqual(false);
    expect(anchorHtml.includes("animation:")).toEqual(false);
    expect(positionHtml.includes("animation:")).toEqual(false);
  });
});
