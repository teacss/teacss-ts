export function isValidOpacityModifier(value: string): boolean {
  return /^\d{1,3}$/.test(value) && Number(value) <= 100;
}
