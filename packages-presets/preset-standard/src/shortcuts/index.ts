import type { CustomShortcut } from "../types";
import { layoutShortcuts } from "./layout";
import { textShortcuts } from "./text";

export const shortcuts: CustomShortcut[] = [...layoutShortcuts, ...textShortcuts];
