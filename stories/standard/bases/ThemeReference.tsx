import { DemoCanvas } from "@teacss/storybooks/standard/DemoCanvas";
import type { ReactNode } from "react";

// Named themes are configured in the CSS entry and selected by DOM context.

const sectionClassName = "d:grid gap:2x";
const titleClassName = "m:0 font-size:[14px] font-weight:6x";
const introClassName = "m:0 font-size:[12.5px] text-color:[color-mix(in_oklab,currentColor_60%,transparent)]";
const codeClassName = "m:0 p:3x bg-color:[color-mix(in_oklab,currentColor_7%,transparent)] font-family:mono font-size:[12px] line-height:[1.6] overflow-x:auto white-space:pre";
const referenceLinkClassName = "text-color:$teacss-accent";

function Section({ title, intro, code }: { title: string; intro: ReactNode; code: string }) {
  return (
    <section className={sectionClassName}>
      <h3 className={titleClassName}>{title}</h3>
      <p className={introClassName}>{intro}</p>
      <pre className={codeClassName}>
        <code>{code}</code>
      </pre>
    </section>
  );
}

const declareCode = `@custom { --color-brand-500: #0f766e; }
@custom dark { --color-brand-500: #2dd4bf; }
@custom theme ocean { --color-brand-500: #0e7490; --radius-4x: 0.75rem; }
@custom theme ocean dark { --color-brand-500: #22d3ee; }`;

const activateCode = `<html data-css-mode="dark">
  <body>
    <section data-css-theme="ocean">
      <button class="bg-color:brand-500 rd:4x">Ocean dark brand</button>
    </section>
  </body>
</html>`;

const regionsCode = `<html data-css-theme="ocean" data-css-mode="dark">
  <section data-css-mode="light">
    <!-- ocean + light: theme falls back to html -->
    <aside data-css-theme="forest">
      <!-- forest + dark: mode falls back to html -->
    </aside>
  </section>
</html>`;

export function ThemeReference() {
  return (
    <DemoCanvas
      title="theme"
      intro={
        <>
          Named themes select the CSS custom properties for a region. Declare them in the CSS entry, then select them with <code>data-css-theme</code> and select a mode with <code>data-css-mode</code>. The shared prefix reduces collisions with component state.{" "}
          <a href="https://drafts.csswg.org/css-variables/" target="_blank" rel="noreferrer" className={referenceLinkClassName}>
            CSSWG: CSS custom properties
          </a>
        </>
      }
      examplesNote="Declare named themes, select a region, and understand how omitted context falls back to the page."
    >
      <Section
        title="Declare variants in the CSS entry"
        intro={
          <>
            <code>@custom theme &lt;name&gt;</code> declares a named variant; a <code>dark</code> sub-block adds its color-only dark overrides. Names are kebab-case (<code>dark</code>/<code>light</code> reserved), and a variant may only override a value the base theme or a base <code>@custom</code> block declares —
            anything else registers nothing and is reported.
          </>
        }
        code={declareCode}
      />
      <Section
        title="Select the theme and mode"
        intro={
          <>
            Set the page context on <code>&lt;html&gt;</code>. A local <code>data-css-theme</code> or <code>data-css-mode</code> starts a region for both values: the element supplies its own values and reads any omitted value directly from <code>&lt;html&gt;</code>. Descendants use that pair until another region
            starts.
          </>
        }
        code={activateCode}
      />
      <Section
        title="Each region resolves its own pair"
        intro="A nested region skips intermediate regions when filling an omitted value. A selected theme falls back to global tokens for missing values; it does not merge with an outer named theme. Empty or unknown attribute values select neutral context while still starting a region."
        code={regionsCode}
      />
    </DemoCanvas>
  );
}
