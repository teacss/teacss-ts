const iconNamePattern = String.raw`[\w]+(?:-[\w]+)+`;

/** Canonical generated utility: `icon:<collection>-<name>[?<mode>]`. */
export const iconRuleRE = new RegExp(`^icon:(${iconNamePattern})(?:\\?(mask|bg|auto))?$`);

export const iconValuePattern = `^${iconNamePattern}(?:\\?(?:mask|bg|auto))?$`;
const iconValueRE = new RegExp(iconValuePattern);

/** Check the value portion parsed from a canonical `icon:*` utility. */
export function isCanonicalIconValue(value: string | undefined): boolean {
  return value != null && iconValueRE.test(value);
}
