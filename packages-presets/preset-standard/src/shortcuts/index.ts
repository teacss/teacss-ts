import type { CustomShortcut } from "../types";
import { codeShortcuts } from "./code";
import { layoutShortcuts } from "./layout";

export const shortcuts: CustomShortcut[] = [...codeShortcuts, ...layoutShortcuts];
