import type { CustomShortcut } from "../types";
import { accessibilityShortcuts } from "./accessibility";
import { backgroundPatternShortcuts } from "./background-pattern";
import { chevronShortcuts } from "./chevron";
import { contentShortcuts } from "./content";
import { controlShortcuts } from "./control";
import { layoutShortcuts } from "./layout";
import { lookShortcuts } from "./look";
import { mediaShortcuts } from "./media";
import { overlayShortcuts } from "./overlay";
import { resetShortcuts } from "./reset";
import { skeletonShortcuts } from "./skeleton";
import { surfaceShortcuts } from "./surface";
import { transitionShortcuts } from "./transition";
import { typographyShortcuts } from "./typography";

export const commonsShortcuts: CustomShortcut[] = [
  ...accessibilityShortcuts,
  ...backgroundPatternShortcuts,
  ...chevronShortcuts,
  ...contentShortcuts,
  ...lookShortcuts,
  ...controlShortcuts,
  ...layoutShortcuts,
  ...mediaShortcuts,
  ...overlayShortcuts,
  ...resetShortcuts,
  ...skeletonShortcuts,
  ...surfaceShortcuts,
  ...transitionShortcuts,
  ...typographyShortcuts,
];
