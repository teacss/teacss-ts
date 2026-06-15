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
  modes,
  modeTrigger: "class" as const,
  defaultMode: "light" as const,
  breakpoint,
  container,
  radius,
  spacing,
  animation,
  // Typography scales — hyphenated keys so vars read as `--font-weight-5x`, etc.
  "font-family": fontFamily,
  "font-weight": fontWeight,
  "font-size": fontSize,
  "line-height": lineHeight,
  "letter-spacing": letterSpacing,
  "word-spacing": wordSpacing,
  shadow: boxShadow,
  "inset-shadow": insetShadow,
  "text-shadow": textShadow,
  blur,
  dropShadow,
  timing,
};
