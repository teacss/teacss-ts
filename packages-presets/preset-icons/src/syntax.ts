const iconNamePattern = String.raw`[\w]+(?:-[\w]+)+`;

/** Canonical generated utility: `icon:<collection>-<name>[?<mode>]`. */
export const iconRuleRE = new RegExp(`^icon:(${iconNamePattern})(?:\\?(mask|bg|auto))?$`);
