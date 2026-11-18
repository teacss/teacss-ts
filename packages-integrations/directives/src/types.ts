import type { MagicStringLike, SourceCodeTransformer, StringifiedUtil, TeacssGenerator } from "@teacss/core";
import type { Enclosing } from "./apply";
import type { Preprocessor } from "./css-items";

export interface TransformerDirectivesOptions {
  enforce?: SourceCodeTransformer["enforce"];

  /**
   * Throw an error if utils or themes are not found.
   *
   * @default true
   */
  throwOnMissing?: boolean;

  /**
   * Treat CSS custom properties as @apply directives for CSS syntax compatibility.
   *
   * Pass `false` to disable.
   *
   * @default ['--at-apply']
   */
  applyVariable?: false | string | string[];
}

/**
 * Where a block stands, which decides where an applied utility's other rules go:
 * after the rule at the top level; directly in a CSS `@scope` likewise, a
 * selector being relative to the scoping root unless it names `&` or `:scope`;
 * in a style rule, top-level-only at-rules such as `@property` are hoisted; a
 * `@keyframes` block also has no place for a utility with a selector or condition.
 */
export type Nesting = "top-level" | "scope" | "style-rule" | "keyframes";

export interface TransformerDirectivesContext {
  code: MagicStringLike;
  /** The stylesheet as the directives read it, offset for offset with `code.original`. */
  source: string;
  generator: TeacssGenerator;
  options: TransformerDirectivesOptions;
  applyVariable: string[];
  filename?: string;
  /** Sass, Less or Stylus source written with braces; `"stylus"` for Stylus. */
  preprocessor: Preprocessor;
  /** Applied payloads owned by this stylesheet, keyed by source offset. */
  applyUtilities: Map<number, StringifiedUtil[]>;
  /** At-rules an `@apply` inside a style rule writes, each once, for the end of the stylesheet. */
  hoisted: string[];
  nesting: Nesting;
  /** The style rule whose standalone CSS an `@apply` in a nested at-rule or rule follows, with the at-rules between them. */
  enclosing?: Enclosing;
  /** Inside a descriptor block, which rejects `var()`. */
  literalColors: boolean;
}
