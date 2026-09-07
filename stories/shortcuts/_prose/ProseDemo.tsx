import { DemoCanvas } from "@teacss/storybooks/standard/DemoCanvas";
import type { ReactNode } from "react";

const mediaPreview = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 960 480'%3E%3Crect width='960' height='480' fill='%230f766e'/%3E%3Ccircle cx='480' cy='240' r='120' fill='%2399f6e4'/%3E%3C/svg%3E";

export function ProseDemo(): ReactNode {
  return (
    <DemoCanvas
      title="Complete semantic content"
      intro={
        <>
          The Shortcuts preset supplies <code>prose</code> with zero-specificity descendant selectors. It sets a readable root scale and measure; ordinary utilities customize layout, colors and individual elements. Its selector model follows{" "}
          <a href="https://www.w3.org/TR/selectors-4/#zero-matches" target="_blank" rel="noreferrer" className="text-color:$color-foreground decoration-line:underline">
            W3C Selectors Level 4
          </a>
          .
        </>
      }
      examplesNote="A complete editorial specimen. Colors on code, borders and captions are consumer-owned utilities, not prose defaults."
    >
      <div className="p-y:4x p-x:[min(1rem,4%)] bg-color:[color-mix(in_oklab,currentColor_4%,transparent)]">
        <article data-article-template="" className="prose">
          <p>
            <strong>Field notes</strong> · 7 min read
          </p>
          <h1>The quiet craft of durable interfaces</h1>
          <p>
            The best reading experiences rarely announce their design system. They rely on <em>calm defaults</em>, clear hierarchy, and{" "}
            <a href="https://www.w3.org/TR/css-cascade-6/" target="_blank" rel="noreferrer">
              small, composable rules
            </a>
            .
          </p>

          <figure>
            <img src={mediaPreview} alt="Abstract teal cover with a pale circular focal point" />
            <figcaption className="text-color:$color-muted-foreground">A restrained visual can establish atmosphere without interrupting the reading rhythm.</figcaption>
          </figure>

          <h2>Start with readable structure</h2>
          <p>Semantic HTML gives the article a useful shape before decoration arrives. The utility can then establish rhythm while ordinary utilities continue to own width, color, and responsive scale.</p>
          <blockquote className="border-s-color:[color-mix(in_oklab,currentColor_25%,transparent)]">Good defaults do not remove choice. They make the common path feel considered before customization begins.</blockquote>

          <h2>A small publishing checklist</h2>
          <ul>
            <li>Lead with one clear idea.</li>
            <li>Use headings to reveal the argument.</li>
            <li>Keep media and code inside the reading measure.</li>
          </ul>
          {/* biome-ignore lint/a11y/noNoninteractiveTabindex lint/a11y/useSemanticElements: preserve preformatted code semantics while naming its keyboard-scrollable region. */}
          <pre aria-label="Article markup example" className="bg-color:[color-mix(in_oklab,currentColor_8%,transparent)] focus-ring" role="region" tabIndex={0}>
            <code>{`<article class="prose">
  <h1>Article title</h1>
  <p>Opening paragraph…</p>
</article>`}</code>
          </pre>
          <h3>Terms used in the workflow</h3>
          <dl>
            <dt>Measure</dt>
            <dd>
              The length of a line, limited by <code>max-inline-size</code>.
            </dd>
            <dt>Rhythm</dt>
            <dd>The spacing between headings, paragraphs and other semantic elements.</dd>
          </dl>
          <h4>Nested steps</h4>
          <ol>
            <li>
              Draft the article.
              <ul>
                <li>Check the examples.</li>
                <li>Review the references.</li>
              </ul>
            </li>
            <li>Publish the result.</li>
          </ol>
          <h5>Editorial checks</h5>
          <h6>Reference details</h6>
          <p>
            A long reference should wrap: <a href="#publishing-reference">publishing-reference-with-a-deliberately-long-unbroken-identifier-for-narrow-reading-measures</a>.
          </p>
          <hr className="border-u-color:[color-mix(in_oklab,currentColor_25%,transparent)]" />
          <table>
            <caption className="text-color:$color-muted-foreground">A small publishing schedule</caption>
            <thead>
              <tr>
                <th scope="col">Stage</th>
                <th scope="col">Owner</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Draft</td>
                <td>Writer</td>
              </tr>
              <tr>
                <td>Review</td>
                <td>Editor</td>
              </tr>
            </tbody>
          </table>
          <figure>
            <video muted controls poster={mediaPreview} aria-label="Silent video poster specimen" />
            <figcaption>Media follows the reading measure without requiring fixed dimensions.</figcaption>
          </figure>
          <section data-teacss-article-exclude className="border-width:1 border-color:$color-border p:4">
            <h2 className="font-size:3x m:0">Embedded application UI</h2>
            <p className="m:0">This subtree keeps its own element styles while inheriting the root font.</p>
          </section>
        </article>
      </div>
    </DemoCanvas>
  );
}
