import { alpha, auto, bracket, cssvar, customIdent, degree, empty, fraction, full, global, integer, none, number, numberWithUnit, percent, placement, position, positiveInteger, properties, px, rem, spacing, square, time, url, video, zero } from "./standard-value-resolvers";
import { createValueHandler } from "./value-handler-factory";

/** The standard set of value handlers assembled into a chainable handler. */
export const valueHandlers = Object.freeze({
  alpha,
  auto,
  bracket,
  cssvar,
  customIdent,
  degree,
  empty,
  fraction,
  full,
  global,
  integer,
  none,
  number,
  numberWithUnit,
  percent,
  placement,
  position,
  positiveInteger,
  properties,
  px,
  rem,
  spacing,
  square,
  time,
  url,
  video,
  zero,
});

export const handler = createValueHandler(valueHandlers);
export const h = handler;
