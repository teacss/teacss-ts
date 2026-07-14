import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { OffsetAnchorDemo, OffsetDistanceDemo, OffsetPathDemo, OffsetPositionDemo, OffsetRotateDemo } from "./MotionsDemo";

describe("motion path stories", () => {
  it("keeps all five properties inspectable in stable static path scenes", async () => {
    const pathHtml = renderToStaticMarkup(<OffsetPathDemo />);
    const distanceHtml = renderToStaticMarkup(<OffsetDistanceDemo />);
    const rotateHtml = renderToStaticMarkup(<OffsetRotateDemo />);
    const anchorHtml = renderToStaticMarkup(<OffsetAnchorDemo />);
    const positionHtml = renderToStaticMarkup(<OffsetPositionDemo />);
    const transformsSource = await Bun.file(new URL("../transforms/TransformsDemo.tsx", import.meta.url)).text();

    expect(pathHtml.includes("offset-path:border-box offset-distance:50%")).toEqual(true);
    expect(distanceHtml.includes("offset-distance:[10px]")).toEqual(true);
    expect(rotateHtml.includes("offset-rotate:[auto_90deg]")).toEqual(true);
    expect(rotateHtml.includes("offset-rotate:[90deg]")).toEqual(true);
    expect(pathHtml.includes("offset-path:[circle(32px_at_center)]")).toEqual(true);
    expect(rotateHtml.includes("clip-path:[polygon(")).toEqual(true);
    expect(anchorHtml.includes("offset-anchor:top-left")).toEqual(true);
    expect(positionHtml.includes("offset-position:[16px_16px]")).toEqual(true);
    expect(positionHtml.includes('data-motion-guide="top-horizontal"')).toEqual(true);
    expect(positionHtml.includes('data-motion-guide="auto-horizontal"')).toEqual(true);
    expect(positionHtml.includes("i-l:[calc(50%_-_8px)] i-t:[calc(50%_-_8px)] w:[calc(50%_+_8px)]")).toEqual(true);
    expect(positionHtml.includes("i-l:[16px] i-t:[16px] w:[calc(100%_-_16px)]")).toEqual(true);
    expect(positionHtml.includes("i-l:[16px] i-t:[16px] w:[calc(100%_-_32px)]")).toEqual(false);
    expect(pathHtml.includes("animation:")).toEqual(false);
    expect(distanceHtml.includes("animation:")).toEqual(false);
    expect(rotateHtml.includes("animation:")).toEqual(false);
    expect(anchorHtml.includes("animation:")).toEqual(false);
    expect(positionHtml.includes("animation:")).toEqual(false);
    expect(transformsSource.includes("offset-path:")).toEqual(false);
    expect(transformsSource.includes("tables.motions")).toEqual(false);
  });
});
