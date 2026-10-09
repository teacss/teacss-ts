import { controlBlock, controlInline, controlSize } from "../commons/control";
import type { CustomShortcut } from "../types";

export const btnShortcuts: CustomShortcut[] = [["btn", ["control-base", "block-size:auto", ...controlSize("min-block-size", 9, 8), controlInline("p-inline", 3), controlBlock("p-block", 1), "decoration-line:none"]]];
