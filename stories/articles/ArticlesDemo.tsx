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
      examplesNote="A finished editorial article showing the recipe in context."
    >
      <DemoSection label={articleClassName} note="A compact, ready-to-adapt long-form layout built from semantic HTML.">
        <div className="p:4x bg-color:[color-mix(in_oklab,currentColor_4%,transparent)]">
          <article data-article-template="" className={articleClassName}>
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
              <figcaption>A restrained visual can establish atmosphere without interrupting the reading rhythm.</figcaption>
            </figure>

            <h2>Start with readable structure</h2>
            <p>Semantic HTML gives the article a useful shape before decoration arrives. A recipe can then establish rhythm while ordinary utilities continue to own width, color, and responsive scale.</p>
            <blockquote>Good defaults do not remove choice. They make the common path feel considered before customization begins.</blockquote>

            <h2>A small publishing checklist</h2>
            <ul>
              <li>Lead with one clear idea.</li>
              <li>Use headings to reveal the argument.</li>
              <li>Keep media and code inside the reading measure.</li>
            </ul>
            <pre>
              <code>{`<article class="article:base">
  <h1>Article title</h1>
  <p>Opening paragraph…</p>
</article>`}</code>
            </pre>
          </article>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
