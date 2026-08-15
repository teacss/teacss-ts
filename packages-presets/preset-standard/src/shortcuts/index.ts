import type { CustomShortcut } from "../types";
import { accessibilityShortcuts } from "./accessibility";
import { arrowShortcuts } from "./arrow";
import { layoutShortcuts } from "./layout";
import { resetShortcuts } from "./reset";
import { skeletonShortcuts } from "./skeleton";
import { textShortcuts } from "./text";
import { transitionShortcuts } from "./transition";

export const shortcuts: CustomShortcut[] = [...resetShortcuts, ...layoutShortcuts, ...accessibilityShortcuts, ...transitionShortcuts, ...textShortcuts, ...skeletonShortcuts, ...arrowShortcuts];
