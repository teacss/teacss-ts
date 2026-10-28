import type { MagicStringLike, SourceCodeTransformer, StringifiedUtil, TeacssGenerator } from "@teacss/core";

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

export interface TransformerDirectivesContext {
  code: MagicStringLike;
  /** The stylesheet as css-tree reads it, offset for offset with `code.original`. */
  source: string;
  generator: TeacssGenerator;
  options: TransformerDirectivesOptions;
  applyVariable: string[];
  offset?: number;
  filename?: string;
  /** Applied payloads owned by this stylesheet, keyed by source offset. */
  applyUtilities?: Map<number, StringifiedUtil[]>;
  /** At-rules an `@apply` inside a style rule writes, keyed by source offset, for the stylesheet's top level. */
  hoisted?: Map<number, string[]>;
}
