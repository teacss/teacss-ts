import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const fabShortcuts: CustomShortcut[] = [["fab", ["pos:fixed", "i-b:[max(1rem,env(safe-area-inset-bottom))]", "i-e:4", "z-index:40", elementDisplay("flex"), "flex-direction:column-reverse", "align-items:end", "gap:2", "pointer-events:none", "pointer-events:auto@[:where(&)_>_*]"]]];
