import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ContainDemo, ContainerNameDemo, ContainerTypeDemo, ContentVisibilityDemo } from "./ContainmentDemo";

test("contain demo teaches every standard contain keyword", () => {
  const html = renderToStaticMarkup(<ContainDemo />);

  for (const value of ["none", "strict", "content", "size", "inline-size", "layout", "style", "paint"]) {
    expect(html).toContain(`contain:${value}`);
  }

  expect(html).toContain("paint containment clips descendant painting");
  expect(html).toContain("combines size, layout, style, and paint");
  expect(html).toContain("intrinsic size");
});

test("content-visibility demo teaches visible, hidden, and auto rendering", () => {
  const html = renderToStaticMarkup(<ContentVisibilityDemo />);

  for (const value of ["visible", "hidden", "auto"]) {
    expect(html).toContain(`content-vis:${value}`);
  }

  expect(html).toContain("skip rendering");
  expect(html).toContain("reserve layout space");
});

test("container demos teach query type and named container targeting", () => {
  const typeHtml = renderToStaticMarkup(<ContainerTypeDemo />);
  const nameHtml = renderToStaticMarkup(<ContainerNameDemo />);

  for (const value of ["inline-size", "size", "normal"]) {
    expect(typeHtml).toContain(`container-type:${value}`);
  }

  expect(nameHtml).toContain("container-name:sidebar");
  expect(nameHtml).toContain("container-name:main");
  expect(nameHtml).toContain("container-name:none");
  expect(nameHtml).toContain("@container-sm/sidebar");
});
