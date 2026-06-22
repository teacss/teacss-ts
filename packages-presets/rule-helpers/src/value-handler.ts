import { createValueHandler } from "./handlers";
import * as valueHandlers from "./value-handlers";

/** The standard set of value handlers assembled into a chainable handler. */
export const handler = createValueHandler(valueHandlers);
export const h = handler;
export { valueHandlers };
