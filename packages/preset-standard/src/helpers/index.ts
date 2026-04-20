import { createValueHandler } from "@teacss/rule-helpers";
import * as valueHandlers from "./handlers";

export * from "./constants";
export { directionSize, numberResolver } from "./directionSize";
export * from "./makeStaticRules";
export * from "./mappings";

export const handler = createValueHandler(valueHandlers);
export const h = handler;

export { valueHandlers };
