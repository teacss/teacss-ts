const iconNamePattern = String.raw`[\w]+(?:-[\w]+)+`;

/** Canonical generated utility: `icon:<collection>-<name>[?<mode>]`. */
export const iconRuleRE = new RegExp(`^icon:(${iconNamePattern})(?:\\?(mask|bg|auto))?$`);

const iconValueRE = new RegExp(`^${iconNamePattern}(?:\\?(?:mask|bg|auto))?$`);

/** Check the value portion parsed from a canonical `icon:*` utility. */
export function isCanonicalIconValue(value: string | undefined): boolean {
  return value != null && iconValueRE.test(value);
}
