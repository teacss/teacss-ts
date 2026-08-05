/**
 * Attribute helpers for component authors composing recipes with arbitrary
 * pass-through DOM attributes.
 */

/**
 * Return a shallow copy of `attributes` without the entries whose names appear
 * in `ownedNames`, compared case-insensitively — HTML attribute names are
 * case-insensitive, so `onClick` and `onclick` collide on the same attribute.
 * Use it to strip component-owned attributes before spreading the rest onto an
 * element. The input object is not mutated; symbol-keyed entries are preserved.
 */
export function omitOwnedAttributes<T extends object>(attributes: T, ownedNames: readonly string[]): Partial<T> {
  const safeAttributes = { ...attributes } as Record<string, unknown>;
  const owned = new Set(ownedNames.map((name) => name.toLowerCase()));

  for (const name of Object.keys(safeAttributes)) {
    if (owned.has(name.toLowerCase())) delete safeAttributes[name];
  }

  return safeAttributes as Partial<T>;
}
