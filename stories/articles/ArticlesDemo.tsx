import type { ReactNode } from "react";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const articleClassName = "article:base max-inline-size:65ch m-a:auto font-size:3x font-size:4x@md text-color:$color-foreground text-color:teal-700@_a";
const mediaPreview = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 960 480'%3E%3Crect width='960' height='480' fill='%230f766e'/%3E%3Ccircle cx='480' cy='240' r='120' fill='%2399f6e4'/%3E%3C/svg%3E";

export function ArticlesDemo(): ReactNode {
  return (
    <DemoCanvas
      title="articles"
      intro={
        <>
          The articles preset supplies one fixed, zero-specificity semantic recipe. Compose width, centering, root scale, inherited color, responsive changes, and descendant overrides with normal utilities. Its selector model follows{" "}
          <a href="https://www.w3.org/TR/selectors-4/#zero-matches" target="_blank" rel="noreferrer" className="text-color:$teacss-accent">
            W3C Selectors Level 4
          </a>
          .
        </>
      }
      examplesNote="The complete semantic target set is shown in one article, including responsive root composition, a descendant link override, and an excluded application-UI subtree."
    >
      <DemoSection label={articleClassName} note="article:base styles semantic descendants only. The other classes own the article scope's width, centering, scale, color, responsive change, and link override.">
        <div className="p:4x bg-color:[color-mix(in_oklab,currentColor_4%,transparent)]">
          <article className={articleClassName}>
            <h1 data-article-target="h1">A predictable long-form article</h1>
            <p data-article-target="p">
              The recipe keeps <strong>strong importance</strong>, <em>native emphasis</em>, and an{" "}
              <a data-article-target="a" href="https://www.w3.org/TR/html52/grouping-content.html" target="_blank" rel="noreferrer">
                ordinary semantic link
              </a>
              .
            </p>

            <h2 data-article-target="h2">Text and quotations</h2>
            <h3 data-article-target="h3">Heading level three</h3>
            <h4 data-article-target="h4">Heading level four</h4>
            <h5 data-article-target="h5">Heading level five</h5>
            <h6 data-article-target="h6">Heading level six</h6>
            <blockquote data-article-target="blockquote">A readable block quotation inherits the article color and adds only rhythm and a logical border.</blockquote>
            <hr data-article-target="hr" />

            <h2>Lists and terms</h2>
            <ol data-article-target="ol">
              <li data-article-target="ol-li">Ordered item</li>
            </ol>
            <ul data-article-target="ul">
              <li data-article-target="ul-li">Unordered item</li>
            </ul>
            <dl data-article-target="dl">
              <dt data-article-target="dt">Predictability</dt>
              <dd data-article-target="dd">One explicit recipe with normal atomic overrides.</dd>
            </dl>

            <h2>Code and media</h2>
            <p>
              Inline <code data-article-target="inline-code">article:base</code> stays compact.
            </p>
            <pre data-article-target="pre">
              <code data-article-target="pre-code">{`<article class="article:base">…</article>`}</code>
            </pre>
            <figure data-article-target="figure">
              <img data-article-target="img" src={mediaPreview} alt="Teal rectangle with a pale circle" />
              <figcaption data-article-target="figcaption">Images remain fluid without forcing a display mode.</figcaption>
            </figure>
            <video data-article-target="video" controls poster={mediaPreview} aria-label="Article video placeholder">
              <track default kind="captions" srcLang="en" label="English" src="data:text/vtt,WEBVTT" />
            </video>

            <h2>Tabular data</h2>
            <table data-article-target="table">
              <caption data-article-target="caption">Preset responsibility</caption>
              <thead>
                <tr>
                  <th data-article-target="th" scope="col">
                    Surface
                  </th>
                  <th scope="col">Owner</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td data-article-target="td">Semantic rhythm</td>
                  <td>article:base</td>
                </tr>
              </tbody>
            </table>

            <section data-teacss-article-exclude="" className="d:grid gap:2x p:3x m-t:5x border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_20%,transparent)]">
              <h2 className="m:0 font-size:2x">Excluded application UI</h2>
              <p className="m:0 line-height:normal">This subtree uses only its explicit application classes; the marker does not reset inherited color.</p>
              <button type="button" className="justify-self:start p-x:3x p-y:2x border-width:1 border-style:solid bg-color:transparent text-color:current">
                Interface action
              </button>
            </section>
          </article>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
