import { designColors, designVariables } from "../../../packages-presets/preset-official/src/design";

export interface DesignToken {
  name: string;
  value: string;
  use: string;
}

export interface DesignTokenGroup {
  title: string;
  kind: "color" | "metric";
  tokens: DesignToken[];
}

const defaults: Record<string, string> = { ...Object.fromEntries(Object.entries(designColors).map(([key, value]) => [`color-${key}`, value])), ...Object.fromEntries(Object.entries(designVariables).map(([key, value]) => [key.slice(2), value])) };
const token = (name: string, use: string): DesignToken => ({ name, value: defaults[name], use });

/** Documentation reads its values from the installed preset defaults. */
export const designTokenGroups: DesignTokenGroup[] = [
  {
    title: "interaction colors",
    kind: "color",
    tokens: [
      token("color-accent-foreground", "Text on soft accent surfaces."),
      token("color-hover", "Menu, listbox, navigation and ghost-button hover surfaces."),
      token("color-hover-foreground", "Text and icons on hover surfaces."),
      token("color-selected", "Soft selected options and pressed toggles; solid selections can use primary."),
      token("color-selected-foreground", "Text and icons on soft selected surfaces."),
      token("color-placeholder", "Input placeholders and unfilled combobox labels."),
      token("color-readonly", "Read-only input, textarea and field shells."),
      token("color-invalid", "Invalid field borders, required markers and error text; Astra already exposes this override."),
      token("color-border-strong", "Outline actions and joined-control separators; inputs retain color-input."),
      token("color-backdrop", "Dialog, sheet and drawer backdrops."),
    ],
  },
  {
    title: "status surfaces",
    kind: "color",
    tokens: [
      token("color-info-background", "Soft information alerts and notices."),
      token("color-info-border", "Information boundaries."),
      token("color-info-foreground", "Information text on neutral or soft information surfaces."),
      token("color-success-background", "Soft success alerts, badges and completion states."),
      token("color-success-border", "Success boundaries."),
      token("color-success-foreground", "Success text on neutral or soft success surfaces."),
      token("color-warning-background", "Soft warning alerts and notices."),
      token("color-warning-border", "Warning boundaries; pair with existing color-warning-foreground."),
      token("color-destructive-background", "Soft error alerts and destructive menu items."),
      token("color-destructive-border", "Error boundaries; pair with existing color-destructive-foreground."),
    ],
  },
  {
    title: "control density",
    kind: "metric",
    tokens: [
      token("size-control-1x", "Small buttons and step controls; compact: spacing × 7."),
      token("size-control-2x", "Buttons, fields, calendar days and OTP slots; compact: spacing × 8."),
      token("size-control-3x", "Large actions and fields; compact: spacing × 9."),
      token("size-icon", "Control icons and spinners; compact: spacing × 4."),
    ],
  },
  {
    title: "focus and motion",
    kind: "metric",
    tokens: [
      token("focus-width", "Keyboard outline thickness; keep visible in forced colors."),
      token("focus-offset", "Outside outline offset; inset/flat treatments remain explicit."),
      token("opacity-disabled", "Unavailable controls and field shells; CSS does not block activation."),
      token("duration-1x", "Control feedback, color changes and overlay exit."),
      token("duration-2x", "Disclosure, overlay entry and switch motion."),
      token("duration-3x", "Icon crossfades and progress changes."),
      token("backdrop-blur", "Optional dialog/sheet backdrop blur."),
    ],
  },
];

export const designDefinition = `/* Enabled by @preset "official"; shown for reference, not for copying into your entry. */
:where(:root) {
${Object.entries(defaults)
  .map(([name, value]) => `  --${name}: ${value};`)
  .join("\n")}
}

/* Matches Standard sm (768px) with its default breakpoint settings. */
@media (min-width: 768px) {
  :root, .light, .dark {
    --size-control-1x: calc(var(--spacing) * 7);
    --size-control-2x: calc(var(--spacing) * 8);
    --size-control-3x: calc(var(--spacing) * 9);
    --size-icon: calc(var(--spacing) * 4);
  }
}`;
