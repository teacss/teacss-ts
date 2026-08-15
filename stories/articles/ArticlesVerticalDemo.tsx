import type { ReactNode } from "react";
import { DemoCanvas } from "../_shared/DemoCanvas";
import { AnalectsContent } from "./AnalectsContent";

export function ArticlesVerticalDemo(): ReactNode {
  return (
    <DemoCanvas
      title="zh-vertical"
      intro={
        <>
          <code>article:zh-vertical</code> adds the same Han typography and then turns the flow with{" "}
          <a href="https://www.w3.org/TR/css-writing-modes-4/#block-flow" target="_blank" rel="noreferrer" className="text-color:$teacss-accent">
            W3C CSS Writing Modes writing-mode
          </a>
          . Because the preset's table is written in logical properties throughout, its block and inline axes turn with the flow rather than needing a second table. Two-digit runs stay upright (縦中横) and <code>pre</code> returns to horizontal, since rotating code would break its alignment.
        </>
      }
      examplesNote="The same 《论语·学而篇第一》 set vertically, right to left, from the variant alone — no utility on the scope and no class on any descendant."
    >
      <div className="p:4x bg-color:[color-mix(in_oklab,currentColor_4%,transparent)]">
        {/* No utilities beyond the variant: it carries the flow direction and
            the column height itself. */}
        <article data-article-template="" data-article-vertical="" className="article:zh-vertical">
          <AnalectsContent />
        </article>
      </div>
    </DemoCanvas>
  );
}
