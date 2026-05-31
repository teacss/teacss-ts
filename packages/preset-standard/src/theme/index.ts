import { breakpoint } from "./breakpoint";
import { colors } from "./colors";
import { container } from "./container";
import { modes } from "./modes";
import { radius } from "./radius";
import { spacing } from "./spacing";

export const theme = {
  colors,
  modes,
  modeTrigger: "class" as const,
  defaultMode: "light" as const,
  breakpoint,
  container,
  radius,
  spacing,
};
