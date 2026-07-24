export const STANDARD_ATOM_PREFIX = "@teacss/preset-standard:";

export function standardAtom(...parts: string[]): string {
  return `${STANDARD_ATOM_PREFIX}${parts.join(":")}`;
}
