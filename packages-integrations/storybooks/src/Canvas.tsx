import type { ReactElement, ReactNode } from "react";
import { canvasSpecimen } from "./specimen-code";

export interface CanvasProps {
  children?: ReactNode;
  /**
   * The reserved box and how the anchor sits in it, as TeaCSS utilities —
   * `w:`/`h:` for the room, `flex-direction:`/`justify-content:`/`align-items:`
   * for the placement. `d:flex` is already applied.
   */
  className?: string;
}

/**
 * Story scaffolding: a box that reserves room on the canvas so an absolutely
 * positioned child — an open dropdown panel, a tooltip bubble — is drawn
 * instead of being clipped by the specimen frame.
 *
 * It is not part of the example, and `canvasSpecimen` keeps it out of the
 * snippet. Each story states its own size: two conflicting `w:` utilities on
 * one element resolve by emission order, which the author does not control.
 */
export function Canvas({ children, className = "" }: CanvasProps): ReactElement {
  return <span className={`d:flex ${className}`}>{children}</span>;
}

/** Room for the demo, never markup for the reader. */
canvasSpecimen(Canvas);
