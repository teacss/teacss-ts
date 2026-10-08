import { Fragment, isValidElement, type ReactElement, type ReactNode } from "react";
import { blockActivation } from "./interactions";

/** Utilities that only size the story canvas, never the example itself. */
const CANVAS_UTILITY = /^(?:w|h|min-w|min-h|max-w|max-h):/u;

/**
 * Utilities a story uses to place a demo on the canvas. Only a specimen's
 * outermost element may be dismissed for these: deeper down, a flex row is
 * part of the composition a reader is meant to copy.
 */
const LAYOUT_UTILITY = /^(?:align-content|align-items|align-self|d|flex|flex-direction|flex-wrap|gap|gap-column|gap-row|gap-x|gap-y|grid-columns|grid-rows|h|justify-content|justify-items|max-h|max-w|min-h|min-w|place-items|w):/u;

/** Props that belong to the canvas or to React, not to the snippet. */
const CANVAS_PROPS = new Set(["children", "key", "ref"]);

const INLINE_LIMIT = 80;

const EMPTY_ELEMENT = /^<[A-Za-z][\w.]*\s*\/>$/u;
const PRIVATE_COMPONENT = /^<[A-Z][\w.]*(?:\s[^>]*)?\s*\/>$/u;

const canvasComponents = new WeakSet<object>();
const handlerSources = new WeakMap<object, string>();

/** Register a complete consumer expression for a specimen's event handler. */
export function specimenHandler<Handler extends (...args: never[]) => unknown>(handler: Handler, source: string): Handler {
  handlerSources.set(handler, source);
  return handler;
}

const FALSE_NATIVE_PROPS = new Set(["checked", "defaultChecked", "disabled", "hidden", "multiple", "readOnly", "required"]);

/**
 * Marks a component as story scaffolding. The serializer replaces it with its
 * children at the same depth so private canvas wrappers never reach examples.
 */
export function canvasSpecimen<Component extends object>(component: Component): Component {
  canvasComponents.add(component);
  return component;
}

function isCanvasComponent(type: unknown): boolean {
  if (typeof type !== "function" && (typeof type !== "object" || type === null)) return false;
  return canvasComponents.has(type as object);
}

type ElementProps = Record<string, unknown> & { children?: ReactNode };

function isElement(node: unknown): node is ReactElement<ElementProps> {
  return isValidElement(node);
}

function displayName(type: unknown): string {
  if (typeof type === "string") return type;

  if (typeof type === "function") {
    const named = type as { displayName?: string; name?: string };
    return named.displayName || named.name || "Component";
  }

  if (typeof type === "object" && type !== null) {
    const wrapper = type as { displayName?: string; render?: unknown; type?: unknown };
    if (wrapper.displayName) {
      const lucide = typeof wrapper.render === "function" && String(wrapper.render).includes("lucide-");
      return lucide ? `${wrapper.displayName}Icon` : wrapper.displayName;
    }
    if (wrapper.render !== undefined) return displayName(wrapper.render);
    if (wrapper.type !== undefined) return displayName(wrapper.type);
  }

  return "Component";
}

/** A bare host element whose classes only place the demo is canvas chrome. */
function isCanvas(element: ReactElement<ElementProps>, depth: number): boolean {
  if (typeof element.type !== "string") return false;

  const className = element.props.className;
  if (typeof className !== "string" || className.trim().length === 0) return false;
  if (Object.keys(element.props).some((name) => name !== "className" && !CANVAS_PROPS.has(name))) return false;

  const chrome = depth === 0 ? LAYOUT_UTILITY : CANVAS_UTILITY;
  return className
    .trim()
    .split(/\s+/u)
    .every((utility) => chrome.test(utility));
}

function attribute(name: string, value: unknown): string | null {
  if (CANVAS_PROPS.has(name)) return null;
  if (value === null || value === undefined) return null;
  if (value === true) return name;
  if (value === false && FALSE_NATIVE_PROPS.has(name)) return null;
  if (value === false) return `${name}={false}`;
  if (typeof value === "string") return `${name}="${value}"`;
  if (typeof value === "number") return `${name}={${Number.isInteger(value) ? value : Number(value.toPrecision(4))}}`;
  if (value === blockActivation) return `${name}={(event) => event.preventDefault()}`;
  if (typeof value === "function") return `${name}={${handlerSources.get(value) ?? ((value as { name?: string }).name || "() => {}")}}`;
  if (isElement(value)) return `${name}={${render(value, 0).join(" ").trim()}}`;

  try {
    return `${name}={${JSON.stringify(value)}}`;
  } catch {
    return null;
  }
}

function render(node: ReactNode, depth: number, preserveLayout = false, wrapAttributes = false): string[] {
  const pad = "  ".repeat(depth);

  if (node === null || node === undefined || typeof node === "boolean") return [];

  if (typeof node === "string" || typeof node === "number") {
    return String(node)
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => pad + line);
  }

  if (Array.isArray(node)) return node.flatMap((child) => render(child as ReactNode, depth, preserveLayout, wrapAttributes));

  if (!isElement(node)) return [];
  if (node.type === Fragment) return render(node.props.children, depth, preserveLayout, wrapAttributes);
  if (isCanvasComponent(node.type)) return render(node.props.children, depth, preserveLayout, wrapAttributes);
  if (!preserveLayout && isCanvas(node, depth)) return render(node.props.children, depth, preserveLayout, wrapAttributes);

  const tag = displayName(node.type);
  const attributes = Object.entries(node.props).flatMap(([name, value]) => attribute(name, value) ?? []);
  const open = attributes.length > 0 ? `<${tag} ${attributes.join(" ")}` : `<${tag}`;
  const inner = render(node.props.children, depth + 1, preserveLayout, wrapAttributes);

  if (wrapAttributes && pad.length + open.length > INLINE_LIMIT) {
    const opening = [`${pad}<${tag}`, ...attributes.map((value) => `${pad}  ${value}`), `${pad}${inner.length ? ">" : "/>"}`];
    return inner.length ? [...opening, ...inner, `${pad}</${tag}>`] : opening;
  }

  if (inner.length === 0) return [`${pad}${open} />`];

  const text = typeof node.props.children === "string" || typeof node.props.children === "number";
  if (text && inner.length === 1) {
    const inlined = `${pad}${open}>${inner[0]?.trim() ?? ""}</${tag}>`;
    if (inlined.length <= INLINE_LIMIT) return [inlined];
  }

  return [`${pad}${open}>`, ...inner, `${pad}</${tag}>`];
}

/**
 * Empty elements and self-contained story components carry no consumer markup.
 */
export function isBareSnippet(code: string | undefined): boolean {
  return code === undefined || EMPTY_ELEMENT.test(code) || code.split("\n").every((line) => PRIVATE_COMPONENT.test(line));
}

/** The JSX for one specimen, or `undefined` when it has no serializable content. */
export function specimenCode(node: ReactNode, { preserveLayout = false, wrapAttributes = false }: { preserveLayout?: boolean; wrapAttributes?: boolean } = {}): string | undefined {
  const lines = render(node, 0, preserveLayout, wrapAttributes);
  return lines.length > 0 ? lines.join("\n") : undefined;
}
