import { countTopLevelPseudoElements, isSupportedTopLevelPseudoElementChain } from "./condition-pseudo-elements";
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
const contextConfigs = new WeakMap<object, object>();

export function registerVariantContextConfig(context: object, config: object): void {
  contextConfigs.set(context, config);
}

export function getVariantContextConfig(context: object | undefined): object | undefined {
  return context && contextConfigs.get(context);
}

export function createConditionVariantHandle(parts: ConditionVariantParts): NonNullable<VariantHandler["handle"]> {
  return (input: VariantHandlerContext, next: (input: VariantHandlerContext) => VariantHandlerContext) => {
    const parent = [parts.parent, input.parent].filter(Boolean).join(" $$ ") || input.parent;
    return next({
      ...input,
      prefix: `${parts.prefix}${input.prefix}`,
      selector: `${input.selector}${parts.suffix}${parts.combinator}`,
      pseudo: `${parts.pseudoElement}${input.pseudo}`,
      parent,
      parentOrder: parent === input.parent ? input.parentOrder : undefined,
    });
  };
}

export function registerConditionVariantHandler<T extends VariantHandler>(handler: T, parts: ConditionVariantParts): T {
  metadata.set(handler, parts);
  return handler;
}

export function isConditionVariantHandler(handler: VariantHandler): boolean {
  return metadata.has(handler);
}

/** Returns `null` when the joined condition names more than one pseudo-element; that shortcut member matches nothing. */
export function mergeConditionVariantHandlers(outer: VariantHandler, inner: VariantHandler): VariantHandler | null | undefined {
  const outerParts = metadata.get(outer);
  const innerParts = metadata.get(inner);
  if (!outerParts || !innerParts) return;

  // Pseudo-elements attach from the shortcut's styled element outward. During
  // shortcut expansion `outer` is encountered first, so render the inner
  // contribution before it (`::part(tab)` then `::before`).
  const pseudoElement = `${innerParts.pseudoElement}${outerParts.pseudoElement}`;
  const pseudoElements = countTopLevelPseudoElements(pseudoElement);
  if (pseudoElements > 1 && !isSupportedTopLevelPseudoElementChain(pseudoElement)) return null;

  const parts: ConditionVariantParts = {
    prefix: `${outerParts.prefix}${innerParts.prefix}`,
    suffix: `${outerParts.suffix}${innerParts.suffix}`,
    combinator: `${outerParts.combinator}${innerParts.combinator}`,
    pseudoElement,
    parent: [outerParts.parent, innerParts.parent].filter(Boolean).join(" $$ ") || undefined,
  };
  const handler: VariantHandler = { handle: createConditionVariantHandle(parts) };
  return registerConditionVariantHandler(handler, parts);
}
