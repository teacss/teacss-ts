import type { VariantHandler, VariantHandlerContext } from "./types";

/**
 * Internal role metadata for condition handlers. Shortcut composition can merge
 * these structured parts without changing the ordering contract of arbitrary
 * user-supplied VariantHandlers.
 */
export interface ConditionVariantParts {
  prefix: string;
  suffix: string;
  combinator: string;
  pseudoElement: string;
  parent?: string;
}

const metadata = new WeakMap<VariantHandler, ConditionVariantParts>();

export function createConditionVariantHandle(parts: ConditionVariantParts): NonNullable<VariantHandler["handle"]> {
  return (input: VariantHandlerContext, next: (input: VariantHandlerContext) => VariantHandlerContext) =>
    next({
      ...input,
      prefix: `${parts.prefix}${input.prefix}`,
      selector: `${input.selector}${parts.suffix}${parts.combinator}`,
      pseudo: `${parts.pseudoElement}${input.pseudo}`,
      parent: [parts.parent, input.parent].filter(Boolean).join(" $$ ") || input.parent,
    });
}

export function registerConditionVariantHandler<T extends VariantHandler>(handler: T, parts: ConditionVariantParts): T {
  metadata.set(handler, parts);
  return handler;
}

export function isConditionVariantHandler(handler: VariantHandler): boolean {
  return metadata.has(handler);
}

export function mergeConditionVariantHandlers(outer: VariantHandler, inner: VariantHandler): VariantHandler | undefined {
  const outerParts = metadata.get(outer);
  const innerParts = metadata.get(inner);
  if (!outerParts || !innerParts) return;

  const parts: ConditionVariantParts = {
    prefix: `${outerParts.prefix}${innerParts.prefix}`,
    suffix: `${outerParts.suffix}${innerParts.suffix}`,
    combinator: `${outerParts.combinator}${innerParts.combinator}`,
    pseudoElement: `${outerParts.pseudoElement}${innerParts.pseudoElement}`,
    parent: [outerParts.parent, innerParts.parent].filter(Boolean).join(" $$ ") || undefined,
  };
  const handler: VariantHandler = { handle: createConditionVariantHandle(parts) };
  return registerConditionVariantHandler(handler, parts);
}
