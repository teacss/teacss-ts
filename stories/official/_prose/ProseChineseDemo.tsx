import { DemoCanvas } from "@teacss/storybooks/standard/DemoCanvas";
import type { ReactNode } from "react";
import { AnalectsContent } from "./AnalectsContent";
import { AnalectsTraditional } from "./AnalectsTraditional";

// Written out rather than interpolated so the source scan sees the tokens.
const scopeClasses = { hans: "prose-hans", hant: "prose-hant" } as const;
const verticalClasses = { hans: "prose-hans writing-mode:vertical-rl", hant: "prose-hant writing-mode:vertical-rl" } as const;

const sampleLabelClassName = "d:block m:0 m-b:2x font-family:mono font-size:[12.5px] text-color:$teacss-accent overflow-wrap:anywhere";
const sampleNoteClassName = "m:0 m-b:2x font-size:[12.5px] line-height:[1.5] text-color:$color-foreground";
const sampleFrameClassName = "p:4x bg-color:[color-mix(in_oklab,currentColor_4%,transparent)] border-s-color:[color-mix(in_oklab,currentColor_25%,transparent)]@_blockquote";

/**
 * One canvas per script, showing that script flat and turned.
 *
 * Direction is not a variant, so the two samples differ by one ordinary
 * utility and by nothing else — which is the comparison the page is for.
 */
export function ProseChineseDemo({ variant }: { variant: "hans" | "hant" }): ReactNode {
  const traditional = variant === "hant";
  const script = traditional ? "traditional" : "simplified";
  const passage = traditional ? <AnalectsTraditional /> : <AnalectsContent />;
  const title = traditional ? "論語·學而篇第一" : "论语·学而篇第一";

  return (
    <DemoCanvas
      title={`prose-${variant}`}
      intro={
        <>
          <code>prose-{variant}</code> includes the semantic coverage of <code>prose</code> and adds what Han text needs: the spacing between Han and Latin that{" "}
          <a href="https://www.w3.org/TR/css-text-4/#text-autospace-property" target="_blank" rel="noreferrer" className="text-color:$color-foreground decoration-line:underline">
            W3C CSS Text 4 text-autospace
          </a>{" "}
          inserts, punctuation squeezing through <code>text-spacing-trim</code>, <code>line-break: strict</code> for 避头尾, leading raised to 1.8, justification across the uniform-width glyphs, and paragraphs separated by space rather than indented. It selects {script} glyphs and a matching face, and caps the measure
          at a countable 36 characters.
        </>
      }
      examplesNote={`《${title}》 flat and turned. Direction is not part of the variant, so the second sample adds one ordinary utility — no other utility on either scope and no class on any descendant.`}
    >
      <div>
        <p className={sampleLabelClassName}>
          <code>{scopeClasses[variant]}</code>
        </p>
        <p className={sampleNoteClassName}>Horizontal is the initial flow, so the variant names no direction at all. The measure caps line length here.</p>
        <div className={sampleFrameClassName}>
          <article lang={traditional ? "zh-Hant" : "zh-Hans"} data-article-template="" data-article-chinese={variant} data-article-flow="horizontal" className={scopeClasses[variant]}>
            {passage}
          </article>
        </div>
      </div>

      <div>
        <p className={sampleLabelClassName}>
          <code>{verticalClasses[variant]}</code>
        </p>
        <p className={sampleNoteClassName}>
          The ordinary{" "}
          <a href="https://www.w3.org/TR/css-writing-modes-4/#block-flow" target="_blank" rel="noreferrer" className="text-color:$color-foreground decoration-line:underline">
            W3C CSS Writing Modes writing-mode
          </a>{" "}
          utility turns the flow into right-to-left columns. The logical properties throughout the shared table turn with it, and that same measure now caps column height. <code>pre</code> is the one element that stays horizontal — code would lose every alignment it has — which makes it an orthogonal box, so the
          variants give it a physical margin that clears the text either way. Upright two-digit runs (縦中横) stay manual, since no engine has shipped <code>text-combine-upright: digits</code> and <code>all</code> needs a wrapper per number.
        </p>
        <p className={sampleNoteClassName}>The passage starts on the right. Focus it and use Left Arrow to read later columns, or Right Arrow to return.</p>
        {/* biome-ignore lint/a11y/noNoninteractiveTabindex: the named vertical-writing passage must be keyboard-scrollable. */}
        <section dir="rtl" aria-label={`Vertical ${script} Chinese passage`} className={`${sampleFrameClassName} overflow-x:auto focus-ring`} tabIndex={0}>
          <article dir="ltr" lang={traditional ? "zh-Hant" : "zh-Hans"} data-article-template="" data-article-chinese={variant} data-article-flow="vertical" className={verticalClasses[variant]}>
            {passage}
          </article>
        </section>
      </div>
    </DemoCanvas>
  );
}
