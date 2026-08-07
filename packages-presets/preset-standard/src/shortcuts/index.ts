import type { CustomShortcut } from "../types";
import { layoutShortcuts } from "./layout";
import { resetShortcuts } from "./reset";
import { skeletonShortcuts } from "./skeleton";
import { textShortcuts } from "./text";

export const shortcuts: CustomShortcut[] = [...resetShortcuts, ...layoutShortcuts, ...textShortcuts, ...skeletonShortcuts];
