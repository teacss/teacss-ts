import type { CustomShortcut } from "../types";
import { layoutShortcuts } from "./layout";
import { skeletonShortcuts } from "./skeleton";
import { textShortcuts } from "./text";

export const shortcuts: CustomShortcut[] = [...layoutShortcuts, ...textShortcuts, ...skeletonShortcuts];
