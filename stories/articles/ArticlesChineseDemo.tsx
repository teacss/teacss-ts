import type { ReactNode } from "react";
import { DemoCanvas } from "../_shared/DemoCanvas";
import { AnalectsContent } from "./AnalectsContent";

export function ArticlesChineseDemo(): ReactNode {
  return (
    <DemoCanvas
      title="zh"
      intro={
        <>
          <code>article:zh</code> starts from everything <code>article:base</code> emits and adds what Han text needs: the spacing between Han and Latin that{" "}
          <a href="https://www.w3.org/TR/css-text-4/#text-autospace-property" target="_blank" rel="noreferrer" className="text-color:$teacss-accent">
            W3C CSS Text 4 text-autospace
          </a>{" "}
          inserts, punctuation squeezing through <code>text-spacing-trim</code>, <code>line-break: strict</code> for 避头尾, leading raised to 1.8, a 2em first-line indent, and justification across the uniform-width glyphs.
        </>
      }
      examplesNote="《论语·学而篇第一》 set horizontally: dense Han runs, 「」 corner brackets whose fullwidth padding is trimmed, and mixed digits."
    >
      <div className="p:4x bg-color:[color-mix(in_oklab,currentColor_4%,transparent)]">
        <article data-article-template="" data-article-zh="" className="article:zh max-inline-size:60ch m-a:auto">
          <AnalectsContent />
        </article>
      </div>
    </DemoCanvas>
  );
}
