import { type ComponentType, createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const renderedHtml = new WeakMap<ComponentType, string>();

export function renderDemo(Demo: ComponentType) {
  const cached = renderedHtml.get(Demo);
  if (cached !== undefined) return cached;

  const html = renderToStaticMarkup(createElement(Demo));
  renderedHtml.set(Demo, html);
  return html;
}
