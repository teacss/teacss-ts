import { createValueHandler } from "@teacss/rule-helpers";
import * as valueHandlers from "./handlers";

export * from "@teacss/rule-helpers";
export * from "./color";
export { directionSize, numberResolver, resolveSpacingValue } from "./directionSize";
export * from "./makeStaticRules";
export * from "./mappings";
export * from "./resolveThemeVariable";
export * from "./timing";
export * from "./utilities";

export const handler = createValueHandler(valueHandlers);
export const h = handler;

export { valueHandlers };
