import type { DynamicShortcut, StaticShortcut } from "@teacss/core";
import type { Theme } from "@teacss/preset-standard";

export type CustomShortcut = StaticShortcut | DynamicShortcut<Theme>;
