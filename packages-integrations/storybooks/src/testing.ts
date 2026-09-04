import { type ComponentType, createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const renderedHtml = new WeakMap<ComponentType, string>();

export function renderStoryNode(node: ReactNode) {
  return renderToStaticMarkup(node);
}

export function renderDemo(Demo: ComponentType) {
  const cached = renderedHtml.get(Demo);
  if (cached !== undefined) return cached;

  const html = renderStoryNode(createElement(Demo));
  renderedHtml.set(Demo, html);
  return html;
}
