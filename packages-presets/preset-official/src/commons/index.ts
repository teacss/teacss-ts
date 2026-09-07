import type { CustomShortcut } from "../types";
import { accessibilityShortcuts } from "./accessibility";
import { chevronShortcuts } from "./chevron";
import { controlShortcuts } from "./control";
import { layoutShortcuts } from "./layout";
import { overlayShortcuts } from "./overlay";
import { resetShortcuts } from "./reset";
import { skeletonShortcuts } from "./skeleton";
import { transitionShortcuts } from "./transition";
import { typographyShortcuts } from "./typography";

export const commonsShortcuts: CustomShortcut[] = [...accessibilityShortcuts, ...chevronShortcuts, ...controlShortcuts, ...layoutShortcuts, ...overlayShortcuts, ...resetShortcuts, ...skeletonShortcuts, ...transitionShortcuts, ...typographyShortcuts];
