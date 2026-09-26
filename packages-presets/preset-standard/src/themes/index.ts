import { animation } from "./animation";
import { breakpoint } from "./breakpoint";
import { colors } from "./colors";
import { container } from "./container";
import { blur, dropShadow } from "./filter";
import { modes } from "./modes";
import { radius } from "./radius";
import { boxShadow, insetShadow, textShadow } from "./shadow";
import { spacing } from "./spacing";
import { timing } from "./transition";
import { fontFamily, fontSize, fontWeight, letterSpacing, lineHeight, wordSpacing } from "./typography";

export const theme = {
  colors,
  semanticColors: {},
  modes,
  defaultMode: "light" as const,
  rolePalettes: {},
  breakpoint,
  container,
  radius,
  spacing,
  animation,
  // Typography scales — camelCase keys; emitted vars are kebab-case (`fontWeight` → `--font-weight-5x`).
  fontFamily,
  fontWeight,
  fontSize,
  lineHeight,
  letterSpacing,
  wordSpacing,
  shadow: boxShadow,
  insetShadow,
  textShadow,
  blur,
  dropShadow,
  timing,
};
