import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { OffsetPathDemo, PerspectiveDemo, ScaleZDemo, TransformStyleDemo } from "./TransformsDemo";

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
});
