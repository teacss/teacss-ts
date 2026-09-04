import { DemoCanvas } from "@teacss/storybooks/standard/DemoCanvas";
import type { ReactNode } from "react";

// A reference for named theme variants. The class family is dynamic — every
// name comes from the application's CSS entry — so this page documents the
// declaration grammar, the emitted CSS shape, and the activator contract
// instead of enumerating tokens.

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
@custom theme ocean { --color-brand-500: #0e7490; --radius-md: 0.75rem; }
@custom theme ocean dark { --color-brand-500: #22d3ee; }`;

const activateCode = `<body class="dark">
  <section class="theme-ocean">
    <button class="bg-color:brand-500 rd:md">Ocean dark brand</button>
  </section>
</body>`;

const emittedCode = `:where(:root){--color-brand-500:#0f766e;/* … */}
:where(.dark){--color-brand-500:#2dd4bf;}
:where(.theme-ocean){--radius-md:0.75rem;--color-brand-500:#0e7490;}
:where(.dark .theme-ocean,.theme-ocean:is(.dark),.theme-ocean .dark){--color-brand-500:#22d3ee;}`;

export function ThemeVariantsReference() {
  return (
    <DemoCanvas
      title="theme variants"
      intro={
        <>
          Named theme variants are subtree-scoped overrides of the theme's CSS custom properties, declared in the CSS entry and activated by one <code>theme-&lt;name&gt;</code> class — no regeneration and zero JavaScript.{" "}
          <a href="https://drafts.csswg.org/css-variables/" target="_blank" rel="noreferrer" className={referenceLinkClassName}>
            CSSWG: CSS custom properties
          </a>
        </>
      }
      examplesNote="The declaration grammar, the activating markup, and the CSS the theme preflight emits for the example entry."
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
        title="Activate with one class"
        intro={
          <>
            The bare <code>theme-&lt;name&gt;</code> class re-skins its subtree; dark composes wherever the <code>.dark</code> scope sits. Only declared names match — the activator emits the internal <code>--T-theme</code> indicator, and in <code>cn</code> a later theme class replaces an earlier one.
          </>
        }
        code={activateCode}
      />
      <Section title="Emitted shape" intro="Variant blocks emit zero-specificity, after the base and mode variables, so source order settles same-element collisions and custom-property inheritance settles nesting." code={emittedCode} />
    </DemoCanvas>
  );
}
