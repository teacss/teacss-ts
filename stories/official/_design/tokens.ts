import type { CSSProperties } from "react";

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

/** Application aliases inferred from repeated Official and Astra styling. */
export const designTokenGroups: DesignTokenGroup[] = [
  {
    title: "interaction colors",
    kind: "color",
    tokens: [
      { name: "color-secondary-foreground", value: "var(--color-foreground)", use: "Secondary buttons, avatar counts and keyboard keys." },
      { name: "color-accent-foreground", value: "var(--color-foreground)", use: "Text on soft accent surfaces." },
      { name: "color-hover", value: "var(--color-gray-200)", use: "Menu, listbox, navigation and ghost-button hover surfaces." },
      { name: "color-hover-foreground", value: "var(--color-foreground)", use: "Text and icons on hover surfaces." },
      { name: "color-selected", value: "var(--color-gray-300)", use: "Soft selected options and pressed toggles; solid selections can use primary." },
      { name: "color-selected-foreground", value: "var(--color-foreground)", use: "Text and icons on soft selected surfaces." },
      { name: "color-placeholder", value: "var(--color-muted-foreground)", use: "Input placeholders and unfilled combobox labels." },
      { name: "color-readonly", value: "var(--color-muted)", use: "Read-only input, textarea and field shells." },
      { name: "color-invalid", value: "var(--color-red-900)", use: "Invalid field borders, required markers and error text; Astra already exposes this override." },
      { name: "color-border-strong", value: "var(--color-gray-600)", use: "Outline actions and joined-control separators; inputs retain color-input." },
      { name: "color-backdrop", value: "rgb(0 0 0 / 0.32)", use: "Dialog, sheet and drawer backdrops." },
    ],
  },
  {
    title: "status surfaces",
    kind: "color",
    tokens: [
      { name: "color-info-background", value: "var(--color-blue-150)", use: "Soft information alerts and notices." },
      { name: "color-info-border", value: "var(--color-blue-500)", use: "Information boundaries." },
      { name: "color-info-foreground", value: "var(--color-blue-950)", use: "Information text on neutral or soft information surfaces." },
      { name: "color-success-background", value: "var(--color-jade-150)", use: "Soft success alerts, badges and completion states." },
      { name: "color-success-border", value: "var(--color-jade-500)", use: "Success boundaries." },
      { name: "color-success-foreground", value: "var(--color-jade-950)", use: "Success text on neutral or soft success surfaces." },
      { name: "color-warning-background", value: "var(--color-amber-150)", use: "Soft warning alerts and notices." },
      { name: "color-warning-border", value: "var(--color-amber-500)", use: "Warning boundaries; pair with existing color-warning-foreground." },
      { name: "color-destructive-background", value: "var(--color-red-150)", use: "Soft error alerts and destructive menu items." },
      { name: "color-destructive-border", value: "var(--color-red-500)", use: "Error boundaries; pair with existing color-destructive-foreground." },
    ],
  },
  {
    title: "control density",
    kind: "metric",
    tokens: [
      { name: "size-control-1x", value: "calc(var(--spacing) * 8)", use: "Small buttons and step controls; compact: spacing × 7." },
      { name: "size-control-2x", value: "calc(var(--spacing) * 9)", use: "Buttons, fields, calendar days and OTP slots; compact: spacing × 8." },
      { name: "size-control-3x", value: "calc(var(--spacing) * 10)", use: "Large actions and fields; compact: spacing × 9." },
      { name: "size-icon", value: "calc(var(--spacing) * 4.5)", use: "Control icons and spinners; compact: spacing × 4." },
    ],
  },
  {
    title: "focus and motion",
    kind: "metric",
    tokens: [
      { name: "focus-width", value: "2px", use: "Keyboard outline thickness; keep visible in forced colors." },
      { name: "focus-offset", value: "2px", use: "Outside outline offset; inset/flat treatments remain explicit." },
      { name: "opacity-disabled", value: "0.64", use: "Unavailable controls and field shells; CSS does not block activation." },
      { name: "duration-1x", value: "150ms", use: "Control feedback, color changes and overlay exit." },
      { name: "duration-2x", value: "200ms", use: "Disclosure, overlay entry and switch motion." },
      { name: "duration-3x", value: "300ms", use: "Icon crossfades and progress changes." },
      { name: "backdrop-blur", value: "4px", use: "Optional dialog/sheet backdrop blur." },
    ],
  },
];

export const designStyle = Object.fromEntries(designTokenGroups.flatMap((group) => group.tokens.map(({ name, value }) => [`--${name}`, value]))) as CSSProperties;

export const designDefinition = `/* Application CSS after @teacss; opt-in aliases, not preset defaults. */
:root, .light, .dark {
${designTokenGroups.map((group) => `  /* ${group.title} */\n${group.tokens.map(({ name, value }) => `  --${name}: ${value};`).join("\n")}`).join("\n\n")}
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
