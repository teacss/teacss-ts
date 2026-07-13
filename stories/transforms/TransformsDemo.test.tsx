import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import {
  BackfaceVisibilityDemo,
  OffsetAnchorDemo,
  OffsetDistanceDemo,
  OffsetPathDemo,
  OffsetPositionDemo,
  OffsetRotateDemo,
  PerspectiveDemo,
  PerspectiveOriginDemo,
  RotateDemo,
  ScaleDemo,
  ScaleZDemo,
  SkewDemo,
  TransformBoxDemo,
  TransformDemo,
  TransformOriginDemo,
  TransformStyleDemo,
  TranslateDemo,
  TranslateXDemo,
  TranslateYDemo,
  TranslateZDemo,
  ZoomDemo,
} from "./TransformsDemo";

describe("TransformsDemo styling", () => {
  it("keeps ordinary story layout in TeaCSS classes", async () => {
    const source = await Bun.file(new URL("./TransformsDemo.tsx", import.meta.url)).text();

    expect(source.includes(" style=")).toEqual(false);
    expect(source.includes("<style")).toEqual(false);
    expect(source.includes("CSSProperties")).toEqual(false);
    expect(source.includes("key={sample.className}")).toEqual(false);
  });
});

describe("ScaleZDemo", () => {
  it("uses separated child depth layers inside a real 3D context", () => {
    const html = renderToStaticMarkup(<ScaleZDemo />);

    expect(html.includes('data-transform-context="scale-z-depth"')).toEqual(true);
    expect(html.includes("perspective:300")).toEqual(true);
    expect(html.includes('data-depth-rotator=""')).toEqual(true);
    expect(html.includes("transform-style:3d rotate-y:45")).toEqual(true);
    expect(html.includes("transform-style:3d scale-z:50")).toEqual(true);
    expect(html.includes('data-depth-layer="front"')).toEqual(true);
    expect(html.includes("translate-z:[28px]")).toEqual(true);
    expect(html.includes('data-depth-layer="back"')).toEqual(true);
    expect(html.includes("translate-z:[-28px]")).toEqual(true);
  });
});

describe("TransformStyleDemo", () => {
  it("compares flat and preserve-3d with nested translated children", () => {
    const html = renderToStaticMarkup(<TransformStyleDemo />);

    expect(html.includes('data-transform-context="transform-style-depth"')).toEqual(true);
    expect(html.includes("rotate-y:35 transform-style:3d")).toEqual(true);
    expect(html.includes("rotate-y:35 transform-style:flat")).toEqual(true);
    expect(html.includes("translate-z:[36px]")).toEqual(true);
  });
});

describe("PerspectiveDemo", () => {
  it("applies perspective to the parent of the rotated child", () => {
    const html = renderToStaticMarkup(<PerspectiveDemo />);

    expect(html.includes('data-perspective-stage="none"')).toEqual(true);
    expect(html.includes('data-perspective-stage="600"')).toEqual(true);
    expect(html.includes('data-perspective-stage="300"')).toEqual(true);
    expect(html.includes("rotate-y:45")).toEqual(true);
    expect(html.includes("with preserve-3d")).toEqual(false);
    expect(html.includes("perspective:600 transform-style:3d")).toEqual(false);
  });
});

describe("TransformDemo", () => {
  it("distinguishes an authored transform list from individual transform properties", () => {
    const html = renderToStaticMarkup(<TransformDemo />);

    expect(html.includes("compose into a single transform")).toEqual(false);
    expect(html.includes("transform:[translateX(6px)_rotate(12deg)_scale(1.1)]")).toEqual(true);
    expect(html.includes("translate:[6px_0] rotate:12 scale:110")).toEqual(true);
  });
});

describe("representative transform values", () => {
  it("includes authored dynamic values and only length values on the z translate axis", async () => {
    const source = await Bun.file(new URL("./TransformsDemo.tsx", import.meta.url)).text();
    const html = renderToStaticMarkup(
      <>
        <ScaleDemo />
        <TranslateDemo />
        <TranslateZDemo />
        <ZoomDemo />
      </>,
    );

    expect(html.includes("scale:[1.25]")).toEqual(true);
    expect(html.includes("translate:[8px_4px]")).toEqual(true);
    expect(html.includes("translate-z:[12px]")).toEqual(true);
    expect(html.includes("zoom:50%")).toEqual(true);
    expect(html.includes("zoom:1.5")).toEqual(true);
    expect(source.includes('{ className: "translate-z:full" }')).toEqual(false);
  });

  it("describes static, fractional, exact, and variable translate forms by their real semantics", () => {
    const translateHtml = renderToStaticMarkup(<TranslateDemo />);
    const translateZHtml = renderToStaticMarkup(<TranslateZDemo />);

    expect(translateHtml.includes("Disables the individual translate property.")).toEqual(true);
    expect(translateHtml.includes("Moves along the x axis by spacing step 1.")).toEqual(true);
    expect(translateHtml.includes("Moves along the x axis by 50% of the element size.")).toEqual(true);
    expect(translateHtml.includes("one to three components")).toEqual(true);
    expect(translateHtml.includes("translate:[8px_4px_18px]")).toEqual(true);
    expect(translateHtml.includes("Uses an explicit CSS value for translate; bracket syntax preserves spaces and combined keywords.")).toEqual(true);
    expect(translateHtml.includes("Reads translate from a CSS variable.")).toEqual(true);
    expect(translateZHtml.includes("Uses an explicit CSS value for translate-z; bracket syntax preserves spaces and combined keywords.")).toEqual(true);
    expect(translateZHtml.includes("Reads translate-z from a CSS variable.")).toEqual(true);
  });
});

describe("TransformBoxDemo", () => {
  it("demonstrates SVG reference boxes on real SVG geometry", () => {
    const html = renderToStaticMarkup(<TransformBoxDemo />);

    expect(html.includes('<svg role="img"')).toEqual(true);
    expect(html.includes("transform-box:fill")).toEqual(true);
    expect(html.includes("transform-box:stroke")).toEqual(true);
    expect(html.includes("transform-box:view")).toEqual(true);
    expect(html.includes('stroke-width="12"')).toEqual(true);
    expect(html.includes("transform-box:border")).toEqual(true);
    expect(html.includes("transform-box:content")).toEqual(true);
  });
});

describe("cascade transform samples", () => {
  it("give inherit and initial an explicit parent value", () => {
    const transformOriginHtml = renderToStaticMarkup(<TransformOriginDemo />);
    const perspectiveOriginHtml = renderToStaticMarkup(<PerspectiveOriginDemo />);
    const backfaceHtml = renderToStaticMarkup(<BackfaceVisibilityDemo />);

    expect(transformOriginHtml.includes("transform-origin:top-left")).toEqual(true);
    expect(transformOriginHtml.includes("rotate:45 transform-origin:inherit")).toEqual(true);
    expect(transformOriginHtml.includes("rotate:45 transform-origin:initial")).toEqual(true);
    expect(perspectiveOriginHtml.includes("perspective-origin:top-left")).toEqual(true);
    expect(perspectiveOriginHtml.includes("perspective:300 perspective-origin:inherit")).toEqual(true);
    expect(perspectiveOriginHtml.includes("perspective:300 perspective-origin:initial")).toEqual(true);
    expect(backfaceHtml.includes("backface-vis:hidden")).toEqual(true);
    expect(backfaceHtml.includes("backface-vis:inherit rotate-y:180")).toEqual(true);
    expect(backfaceHtml.includes("backface-vis:initial rotate-y:180")).toEqual(true);
  });
});

describe("focused transform sample grids", () => {
  it("keeps angle coverage representative and translated boxes visible", async () => {
    const rotateHtml = renderToStaticMarkup(<RotateDemo />);
    const translateXHtml = renderToStaticMarkup(<TranslateXDemo />);
    const translateYHtml = renderToStaticMarkup(<TranslateYDemo />);
    const source = await Bun.file(new URL("./TransformsDemo.tsx", import.meta.url)).text();

    expect(rotateHtml.match(/data-transform-target=""/g)?.length).toEqual(5);
    expect(source.includes("max-w:full overflow:hidden outline:")).toEqual(false);
    expect(translateXHtml.includes("translate-x:full")).toEqual(true);
    expect(translateYHtml.includes("translate-y:full")).toEqual(true);
    expect(translateXHtml.includes("min(100%,240px)")).toEqual(true);
    expect(translateYHtml.includes("h:[190px]")).toEqual(true);
  });

  it("keeps transform-origin pivots clear of labels and stage edges", () => {
    const html = renderToStaticMarkup(<TransformOriginDemo />);

    expect(html.includes("min(100%,240px)")).toEqual(true);
    expect(html.includes("h:[220px]")).toEqual(true);
  });

  it("keeps the 45 degree skew and exact two-angle skew inside wide sample cells", () => {
    const html = renderToStaticMarkup(<SkewDemo />);

    expect(html.includes("skew:45")).toEqual(true);
    expect(html.includes("skew:[12deg_6deg]")).toEqual(true);
    expect(html.includes("omitted y angle defaults to 0")).toEqual(true);
    expect(html.includes("min(100%,240px)")).toEqual(true);
  });
});

describe("OffsetPathDemo", () => {
  it("uses stable real path positions without runtime style injection", () => {
    const html = renderToStaticMarkup(<OffsetPathDemo />);

    expect(html.includes('data-motion-mode="static"')).toEqual(true);
    expect(html.includes('data-motion-canvas=""')).toEqual(true);
    expect(html.includes("h:[calc(100%_-_36px)]")).toEqual(true);
    expect(html.includes("rotate:-45")).toEqual(true);
    expect(html.includes("offset-path:[ray(45deg)] offset-distance:50%")).toEqual(true);
    expect(html.includes("offset-path:[circle(50%)] offset-distance:50%")).toEqual(true);
    expect(html.includes("Token reference")).toEqual(true);
    expect(html.includes("<style")).toEqual(false);
    expect(html.includes("animation:")).toEqual(false);
  });

  it("uses a 90 degree ray for examples described as horizontal", () => {
    const html = renderToStaticMarkup(
      <>
        <OffsetDistanceDemo />
        <OffsetRotateDemo />
        <OffsetAnchorDemo />
        <OffsetPositionDemo />
      </>,
    );

    expect(html.includes("offset-path:[ray(90deg)]")).toEqual(true);
    expect(html.includes("offset-path:[ray(0deg)]")).toEqual(false);
  });
});
