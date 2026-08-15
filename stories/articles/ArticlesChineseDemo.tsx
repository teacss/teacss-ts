import type { ReactNode } from "react";
import { DemoCanvas } from "../_shared/DemoCanvas";
import { AnalectsContent } from "./AnalectsContent";
import { AnalectsTraditional } from "./AnalectsTraditional";

/**
 * One canvas for the Chinese variants: the pages differ by the class on the
 * article and by which script the passage is written in, and by nothing else,
 * so what they compare is the typography.
 *
 * `vertical` turns the flow with an ordinary utility rather than a variant of
 * its own, which is the point the vertical page makes.
 */
// Written out rather than interpolated so the source scan sees the tokens.
const scopeClasses = { hans: "article:hans", hant: "article:hant" } as const;

export function ArticlesChineseDemo({ variant, vertical = false }: { variant: "hans" | "hant"; vertical?: boolean }): ReactNode {
  const traditional = variant === "hant";
  const script = traditional ? "traditional" : "simplified";
  const className = vertical ? `${scopeClasses[variant]} writing-mode:vertical-rl` : scopeClasses[variant];

  return (
    <DemoCanvas
      title={vertical ? "vertical" : variant}
      intro={
        <>
          <code>article:{variant}</code> starts from everything <code>article:base</code> emits and adds what Han text needs: the spacing between Han and Latin that{" "}
          <a href="https://www.w3.org/TR/css-text-4/#text-autospace-property" target="_blank" rel="noreferrer" className="text-color:$teacss-accent">
            W3C CSS Text 4 text-autospace
          </a>{" "}
          inserts, punctuation squeezing through <code>text-spacing-trim</code>, <code>line-break: strict</code> for 避头尾, leading raised to 1.8, justification across the uniform-width glyphs, and paragraphs separated by space rather than indented. It selects {script} glyphs and a matching face, and caps the measure
          at a countable 36 characters.
          {vertical ? (
            <>
              {" "}
              Direction is not part of the variant: the ordinary{" "}
              <a href="https://www.w3.org/TR/css-writing-modes-4/#block-flow" target="_blank" rel="noreferrer" className="text-color:$teacss-accent">
                W3C CSS Writing Modes writing-mode
              </a>{" "}
              utility turns the flow into right-to-left columns, the logical properties throughout the shared table turn with it, that one measure now caps column height, and <code>pre</code> returns to horizontal. Upright two-digit runs (縦中横) stay manual, since no engine has shipped{" "}
              <code>text-combine-upright: digits</code> and <code>all</code> needs a wrapper per number. <code>article:hans</code> composes the same way.
            </>
          ) : null}
        </>
      }
      examplesNote={`《${traditional ? "論語·學而篇第一" : "论语·学而篇第一"}》 from ${vertical ? "the two classes" : "the variant"} alone — no other utility on the scope and no class on any descendant.`}
    >
      <div className={`p:4x bg-color:[color-mix(in_oklab,currentColor_4%,transparent)]${vertical ? " overflow-x:auto" : ""}`}>
        <article data-article-template="" data-article-chinese={variant} className={className}>
          {traditional ? <AnalectsTraditional /> : <AnalectsContent />}
        </article>
      </div>
    </DemoCanvas>
  );
}
