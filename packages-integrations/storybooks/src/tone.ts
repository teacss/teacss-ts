/**
 * Shared semantic colour utilities for story specimens. Geometry and type
 * remain local to each story because they are not colour roles.
 */
export const tone = {
  /** Default body text. */
  text: "text-color:$color-foreground",
  /** Secondary text: hints, captions, metadata, an idle tab. */
  muted: "text-color:$color-neutral",
  /** Text carrying the primary hue — a current item, a rating star. */
  accent: "text-color:$color-primary",
  /** A hairline, on an element that sets its own border width. */
  line: "border-color:$color-border",
  /** The outline pairing: a bordered control that keeps default text. */
  outline: "border-color:$color-neutral-border-strong text-color:$color-foreground",
  /** The filled pairing. `border-color:transparent` keeps the box the same size as its outline sibling. */
  solid: "bg-color:$color-primary-solid text-color:$color-primary-solid-foreground border-color:transparent",
  /** A raised surface: card, list, table, navbar. */
  card: "border-color:$color-border bg-color:$color-background text-color:$color-foreground",
  /** A form control's box, including placeholders on itself or direct shell fields. */
  input: "border-color:$color-neutral-border-strong bg-color:$color-background text-color:$color-foreground text-color:$color-neutral@::placeholder text-color:$color-neutral@[&>:is(input,textarea)]@::placeholder",
  /** The same box where the control paints its own mark, as a checkbox and a radio do. */
  inputBare: "border-color:$color-neutral-border-strong bg-color:$color-background",
} as const;

export type Tone = typeof tone;
