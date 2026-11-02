/**
 * Shared numbered role colour utilities for story specimens. Geometry and type
 * remain local to each story because they are not colour roles.
 */
export const tone = {
  /** Default body text. */
  text: "text-color:neutral-950",
  /** Secondary text: hints, captions, metadata, an idle tab. */
  muted: "text-color:neutral-900",
  /** Text carrying the primary hue — a current item, a rating star. */
  accent: "text-color:primary-900",
  /** A hairline, on an element that sets its own border width. */
  line: "border-color:neutral-500",
  /** The outline pairing: a bordered control that keeps default text. */
  outline: "border-color:neutral-900 text-color:neutral-950",
  /** The filled pairing. `border-color:transparent` keeps the box the same size as its outline sibling. */
  solid: "bg-color:primary-900 text-color:neutral-100 border-color:transparent",
  /** A raised surface: card, list, table, navbar. */
  card: "border-color:neutral-500 bg-color:neutral-100 text-color:neutral-950",
  /** A form control's box, including placeholders on itself or direct shell fields. */
  input: "border-color:neutral-900 bg-color:neutral-100 text-color:neutral-950 text-color:neutral-900@::placeholder text-color:neutral-900@[&>:is(input,textarea)]@::placeholder",
  /** The same box where the control paints its own mark, as a checkbox and a radio do. */
  inputBare: "border-color:neutral-900 bg-color:neutral-100",
} as const;

export type Tone = typeof tone;
