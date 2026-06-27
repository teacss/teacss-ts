// bases/Using — a getting-started guide: install, configure, use, and the
// caveats that trip people up. The chrome uses `using-*` class names (no colon),
// so the TeaCSS scanner ignores them; code samples are plain text.

import type { ReactNode } from "react";

const mono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
const sans = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";

const styles = `
.using-root { font-family: ${sans}; color: var(--color-foreground); max-width: 880px; line-height: 1.6; }
.using-title { margin: 0 0 4px; font-size: 22px; font-weight: 650; letter-spacing: -0.02em; }
.using-lead { margin: 0 0 6px; font-size: 14px; color: color-mix(in oklab, currentColor 62%, transparent); max-width: 72ch; }
.using-lead code { font-family: ${mono}; font-size: 12.5px; background: color-mix(in oklab, currentColor 8%, transparent); padding: 1px 5px; border-radius: 5px; }

.using-step { display: grid; grid-template-columns: 30px 1fr; gap: 0 14px; padding: 18px 0; border-top: 1px solid color-mix(in oklab, currentColor 12%, transparent); }
.using-num { width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; font-family: ${mono}; font-size: 13px; font-weight: 600; color: var(--color-background); background: var(--color-foreground); }
.using-h { margin: 2px 0 8px; font-size: 16px; font-weight: 620; }
.using-p { margin: 0 0 10px; font-size: 13.5px; color: color-mix(in oklab, currentColor 74%, transparent); }
.using-p code, .using-li code, .using-callout code { font-family: ${mono}; font-size: 12px; background: color-mix(in oklab, currentColor 9%, transparent); padding: 1px 5px; border-radius: 5px; white-space: nowrap; }

.using-code { font-family: ${mono}; font-size: 12.5px; line-height: 1.65; background: #2d2a2e; color: #e7e4e8; border-radius: 10px; padding: 12px 15px; margin: 0 0 10px; overflow-x: auto; border: 1px solid color-mix(in oklab, currentColor 10%, transparent); white-space: pre; }

.using-tabs { display: flex; gap: 6px; margin: 0 0 8px; font-family: ${mono}; font-size: 12px; }
.using-tab { padding: 3px 9px; border-radius: 6px; background: color-mix(in oklab, currentColor 8%, transparent); color: color-mix(in oklab, currentColor 70%, transparent); }

.using-h2 { margin: 28px 0 4px; font-size: 17px; font-weight: 640; letter-spacing: -0.01em; }
.using-h2-sub { margin: 0 0 14px; font-size: 13px; color: color-mix(in oklab, currentColor 58%, transparent); }
.using-callout { display: grid; grid-template-columns: auto 1fr; gap: 3px 11px; padding: 11px 14px; margin: 0 0 9px; border-radius: 9px; background: color-mix(in oklab, currentColor 5%, transparent); border: 1px solid color-mix(in oklab, currentColor 11%, transparent); }
.using-callout-t { grid-column: 2; font-size: 13.5px; font-weight: 600; margin: 0; }
.using-callout-b { grid-column: 2; font-size: 13px; margin: 1px 0 0; color: color-mix(in oklab, currentColor 76%, transparent); }
.using-dot { width: 7px; height: 7px; border-radius: 50%; margin-top: 7px; background: #67c7c9; }
.using-dot.warn { background: #dfae5e; }
.using-li { font-size: 13px; margin: 0 0 5px; color: color-mix(in oklab, currentColor 78%, transparent); }
`;

const Code = ({ children }: { children: string }) => <pre className="using-code">{children}</pre>;

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <div className="using-step">
      <div className="using-num">{n}</div>
      <div>
        <h3 className="using-h">{title}</h3>
        {children}
      </div>
    </div>
  );
}

function Note({ warn, title, children }: { warn?: boolean; title: string; children: ReactNode }) {
  return (
    <div className="using-callout">
      <div className={`using-dot${warn ? " warn" : ""}`} />
      <p className="using-callout-t">{title}</p>
      <p className="using-callout-b">{children}</p>
    </div>
  );
}

export function Using() {
  return (
    <div className="using-root">
      <style>{styles}</style>

      <h1 className="using-title">Using TeaCSS</h1>
      <p className="using-lead">
        TeaCSS is a colon-syntax atomic CSS toolkit. Every class reads like a CSS declaration, and all state / responsive / relational conditions hang off one <code>@</code> axis. The mental model:
      </p>
      <p className="using-lead">
        <strong>
          one class = one declaration + optional <code>!important</code> + a chain of <code>@</code> conditions.
        </strong>
      </p>

      <Step n={1} title="Install">
        <p className="using-p">
          The simplest path is the all-in-one <code>teacss</code> package — it bundles the engine, the standard preset, every build integration (Vite / PostCSS / Astro / Rsbuild / Bun), and the <code>teacss</code> CLI.
        </p>
        <div className="using-tabs">
          <span className="using-tab">npm</span>
          <span className="using-tab">bun</span>
        </div>
        <Code>{`npm i -D teacss\n# or\nbun add -d teacss`}</Code>
        <p className="using-p">
          Or install only what you need: <code>@teacss/core</code> + <code>@teacss/preset-standard</code> + the integration you use (e.g. <code>@teacss/vite</code>).
        </p>
      </Step>

      <Step n={2} title="Configure the CSS entry">
        <p className="using-p">
          TeaCSS has{" "}
          <strong>
            no <code>teacss.config.*</code> file
          </strong>
          . All configuration lives in your CSS entry (the stylesheet your build tool processes — usually <code>index.css</code>):
        </p>
        <Code>{`/* index.css */\n@preset "@teacss/preset-standard";   /* required — no implicit default */\n@source "./src/**/*.{ts,tsx}";       /* what to scan for classes */\n@teacss;                             /* placeholder → generated utilities */`}</Code>
        <p className="using-p">
          Add a theme with a <code>@custom &#123; … &#125;</code> block (native CSS custom properties), e.g. <code>--color-brand-500: #7c3aed;</code> to extend the palette.
        </p>
      </Step>

      <Step n={3} title="Add the build plugin">
        <p className="using-p">Register the integration for your bundler and import the generated stylesheet once. Vite:</p>
        <Code>{`// vite.config.ts\nimport { defineConfig } from "vite";\nimport { pluginTeacss } from "teacss/vite";\n\nexport default defineConfig({ plugins: [pluginTeacss()] });`}</Code>
        <Code>{`// your entry, once\nimport "virtual:teacss.css";`}</Code>
        <p className="using-p">
          Other integrations use the same named export: <code>teacss/postcss</code>, <code>teacss/astro</code>, <code>teacss/rsbuild</code>, <code>teacss/bun</code> — all <code>pluginTeacss</code>. No bundler? Use the CLI: <code>{`npx teacss "src/**/*" -o tea.css --watch`}</code>.
        </p>
      </Step>

      <Step n={4} title="Write classes">
        <p className="using-p">
          Utilities read like declarations; conditions attach with <code>@</code>:
        </p>
        <Code>{`<!-- padding · palette color on hover, at md and up -->\n<div class="p:4 bg-color:red-500@hover@md"></div>`}</Code>
      </Step>

      <h2 className="using-h2">Things to know</h2>
      <p className="using-h2-sub">The differences from Tailwind-style toolkits that catch people first.</p>

      <Note title="Config lives in the CSS entry — not a JS/TS config file.">
        Discovery order: <code>./index.css</code> → <code>./src/index.css</code> → the first root <code>.css</code> containing <code>@teacss</code> (override with <code>package.json</code> <code>"teacss".entry</code>). You <em>must</em> declare <code>@preset</code> — there is no implicit default preset.
      </Note>

      <Note warn title="What gets scanned matters.">
        The build-time scan follows your <code>@source</code> globs. In Vite <strong>dev</strong>, class strings are only picked up from <code>.tsx · .jsx · .vue · .svelte · .astro · .html · .md</code> —{" "}
        <strong>
          plain <code>.ts</code> / <code>.js</code> files are not scanned
        </strong>
        . Put dynamic class strings in a scanned file, or extend <code>content.pipeline.include</code>.
      </Note>

      <Note title="Colors take a palette step.">
        Write <code>bg-color:red-500</code> (steps <code>100…950</code>), not <code>bg-color:red</code>. A bare color name is passed through as a raw CSS value. There are no built-in semantic colors (<code>primary</code> etc.) — compose them with a shortcut or a variable.
      </Note>

      <Note title="“@” is the whole condition axis.">
        Pseudo-classes, media/container queries, relations, arbitrary selectors — all attach with <code>@</code> and AND together (<code>@hover@md</code>). The <strong>right-most</strong> element is the one styled. Order is selector-first: target → state → media (<code>rotate:90@_svg@group-hover@md</code>).
        Cross-element state uses <code>@group-*</code> / <code>@peer-*</code>.
      </Note>

      <Note title="Arbitrary values use [ ] with _ for spaces.">
        <code>m:[1rem_2rem]</code>, <code>w:[calc(100%_-_1rem)]</code>, <code>content:[""]</code>. There are <strong>no arbitrary properties</strong> (<code>[prop:value]</code>) — the vocabulary is deliberately closed and predictable.
      </Note>

      <Note title="Longhand only; one declaration per class.">
        It is <code>p:4</code>, not <code>p-4</code>. CSS shorthands (<code>font</code>, <code>background</code>, <code>grid</code>…) are not provided — use their longhands (<code>bg-color:</code>, <code>grid-template-columns:</code>). Multi-value goes through <code>[ ]</code>. Negatives are value-side:{" "}
        <code>m:-2</code>, not <code>-m:2</code>.
      </Note>

      <Note title="Vite drives CSS through lightningcss by default.">
        The Vite plugin replaces PostCSS + esbuild with lightningcss (minify + vendor-prefix). Opt back in with <code>pluginTeacss(&#123; lightningcss: false &#125;)</code>. An explicit <code>css.transformer</code> in your Vite config always wins.
      </Note>

      <h2 className="using-h2">Also good to know</h2>
      <p className="using-h2-sub">Smaller things you’ll reach for.</p>
      <p className="using-li">
        • <code>@apply &lt;tokens&gt;;</code> is inlined inside any <code>.css</code> rule at build time (plus <code>@screen</code> / <code>theme()</code> / <code>icon()</code>).
      </p>
      <p className="using-li">
        • <code>$var</code> references a theme variable on the value side (<code>m:$gap</code>) and defines one on the property side (<code>$size:2.5rem</code>).
      </p>
      <p className="using-li">
        • <code>&#123;decl;decl&#125;@cond</code> groups several declarations under one condition (local DRY); <code>@recipe</code> / Shortcuts compile reuse into a named class.
      </p>
      <p className="using-li">
        • Dark mode: <code>@dark</code> follows a <code>.dark</code> ancestor (class-triggered); <code>@os-dark</code> follows the OS media query.
      </p>
    </div>
  );
}
