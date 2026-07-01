// started/installation - install, configure the CSS entry, add the build
// plugin, write classes. The chrome uses `using-*` class names (no colon), so
// the TeaCSS scanner ignores them; code samples are plain text.

import type { ReactNode } from "react";

const mono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
const sans = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";

export const usingStyles = `
.using-root { font-family: ${sans}; color: var(--color-foreground); max-width: 880px; line-height: 1.6; }
.using-title { margin: 0 0 4px; font-size: 22px; font-weight: 650; letter-spacing: 0; }
.using-lead { margin: 0 0 6px; font-size: 14px; color: color-mix(in oklab, currentColor 62%, transparent); max-width: 72ch; }
.using-lead code { font-family: ${mono}; font-size: 12.5px; background: color-mix(in oklab, currentColor 8%, transparent); padding: 1px 5px; }
.using-strong { color: var(--color-foreground); font-weight: 650; }

.using-step { display: grid; grid-template-columns: 30px 1fr; gap: 0 14px; padding: 18px 0; border-top: 1px solid color-mix(in oklab, currentColor 12%, transparent); }
.using-num { width: 26px; height: 26px; display: grid; place-items: center; font-family: ${mono}; font-size: 13px; font-weight: 600; color: var(--color-background); background: var(--color-foreground); }
.using-h { margin: 2px 0 8px; font-size: 16px; font-weight: 620; }
.using-p { margin: 0 0 10px; font-size: 13.5px; color: color-mix(in oklab, currentColor 74%, transparent); }
.using-p code { font-family: ${mono}; font-size: 12px; background: color-mix(in oklab, currentColor 9%, transparent); padding: 1px 5px; white-space: nowrap; }

.using-code { font-family: ${mono}; font-size: 12.5px; line-height: 1.65; background: #2d2a2e; color: #e7e4e8; padding: 12px 15px; margin: 0 0 10px; overflow-x: auto; border: 1px solid color-mix(in oklab, currentColor 10%, transparent); white-space: pre; }

.using-tabs { display: flex; gap: 6px; margin: 0 0 8px; font-family: ${mono}; font-size: 12px; }
.using-tab { padding: 3px 9px; background: color-mix(in oklab, currentColor 8%, transparent); color: color-mix(in oklab, currentColor 70%, transparent); }
.using-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 10px; margin: 0 0 10px; }
.using-card { border: 1px solid color-mix(in oklab, currentColor 12%, transparent); padding: 12px; background: color-mix(in oklab, currentColor 3%, transparent); }
.using-card-title { margin: 0 0 5px; font-size: 13px; font-weight: 650; }
.using-card-text { margin: 0; font-size: 12.5px; color: color-mix(in oklab, currentColor 66%, transparent); }
.using-list { margin: 0 0 10px; padding-left: 18px; display: grid; gap: 5px; font-size: 13px; color: color-mix(in oklab, currentColor 72%, transparent); }
.using-list code { font-family: ${mono}; font-size: 12px; background: color-mix(in oklab, currentColor 9%, transparent); padding: 1px 5px; white-space: nowrap; }
.using-note { margin: 0 0 10px; padding: 10px 12px; border-left: 3px solid #7c3aed; background: color-mix(in oklab, #7c3aed 8%, transparent); font-size: 13px; color: color-mix(in oklab, currentColor 78%, transparent); }
.using-note code { font-family: ${mono}; font-size: 12px; background: color-mix(in oklab, currentColor 9%, transparent); padding: 1px 5px; white-space: nowrap; }
.using-table { width: 100%; border-collapse: collapse; margin: 0 0 10px; font-size: 12.5px; }
.using-table th { text-align: left; font-weight: 650; color: color-mix(in oklab, currentColor 82%, transparent); border-bottom: 1px solid color-mix(in oklab, currentColor 14%, transparent); padding: 7px 8px; }
.using-table td { border-bottom: 1px solid color-mix(in oklab, currentColor 9%, transparent); padding: 7px 8px; vertical-align: top; }
.using-table code { font-family: ${mono}; font-size: 12px; background: color-mix(in oklab, currentColor 8%, transparent); padding: 1px 5px; white-space: nowrap; }
`;

export const UsingCode = ({ children }: { children: string }) => <pre className="using-code">{children}</pre>;
const presetPackage = "@teacss" + "/" + "preset-standard";
const sourceGlob = "./src/**/*." + "{ts,tsx}";
const cssEntryExample = [
  "/* index.css or src/index.css */",
  '@preset "' + presetPackage + '";   /* required - no implicit default */',
  '@source "' + sourceGlob + '";       /* files TeaCSS scans for class strings */',
  "@custom {",
  "  --color-brand-500: #7c3aed;",
  "}",
  "@teacss;                             /* placeholder -> generated utilities */",
].join("\n");

export function UsingCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="using-card">
      <h3 className="using-card-title">{title}</h3>
      <p className="using-card-text">{children}</p>
    </div>
  );
}

export function UsingStep({ n, title, children }: { n: number; title: string; children: ReactNode }) {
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

export function Using() {
  return (
    <div className="using-root">
      <style>{usingStyles}</style>

      <h1 className="using-title">Using TeaCSS</h1>
      <p className="using-lead">
        TeaCSS is a colon-syntax atomic CSS toolkit. Every class reads like a CSS declaration, and all state / responsive / relational conditions hang off one <code>@</code> axis. The mental model:
      </p>
      <p className="using-lead">
        <strong>
          one class = one declaration + optional <code>!important</code> + a chain of <code>@</code> conditions.
        </strong>
      </p>

      <UsingStep n={1} title="Install">
        <p className="using-p">
          For application code, start with the all-in-one <code>teacss</code> package. It exposes the runtime <code>cn</code> helper plus build integration subpaths such as <code>teacss/vite</code>, <code>teacss/rsbuild</code>, <code>teacss/astro</code>, <code>teacss/postcss</code>, <code>teacss/bun</code>, and{" "}
          <code>teacss/preset-standard</code>.
        </p>
        <div className="using-tabs">
          <span className="using-tab">npm</span>
          <span className="using-tab">pnpm</span>
          <span className="using-tab">bun</span>
        </div>
        <UsingCode>{`npm install teacss\n# or\npnpm add teacss\n# or\nbun add teacss`}</UsingCode>
        <p className="using-p">If you are generating a standalone CSS file without a bundler, add the separate CLI package too:</p>
        <UsingCode>{`bun add -d @teacss/cli\nteacss "src/**/*.{ts,tsx,html}" -o tea.css --watch`}</UsingCode>
      </UsingStep>

      <UsingStep n={2} title="Configure the CSS entry">
        <p className="using-p">
          TeaCSS has{" "}
          <strong>
            no <code>teacss.config.*</code> file
          </strong>
          . All configuration lives in your CSS entry (the stylesheet your build tool processes — usually <code>index.css</code>):
        </p>
        <UsingCode>{cssEntryExample}</UsingCode>
        <p className="using-p">
          The default discovery order is <code>./index.css</code> then <code>./src/index.css</code>. In a monorepo or unusual folder layout, set an explicit entry in <code>package.json</code>:
        </p>
        <UsingCode>{`{\n  "teacss": {\n    "entry": "./src/styles/tea.css"\n  }\n}`}</UsingCode>
        <p className="using-p">
          Add theme values with <code>@custom &#123; ... &#125;</code>. The names are real CSS custom properties, so <code>--color-brand-500</code> makes <code>bg-color:brand-500</code> available.
        </p>
      </UsingStep>

      <UsingStep n={3} title="Add the build plugin">
        <p className="using-p">Register the integration for your bundler. With Vite, import the virtual stylesheet once from your app entry:</p>
        <UsingCode>{`// vite.config.ts\nimport { defineConfig } from "vite";\nimport { pluginTeacss } from "teacss/vite";\n\nexport default defineConfig({ plugins: [pluginTeacss()] });`}</UsingCode>
        <UsingCode>{`// your entry, once\nimport "virtual:teacss.css";`}</UsingCode>
        <p className="using-p">
          Other integrations keep the same idea but match the host: <code>teacss/rsbuild</code> registers <code>pluginTeacss()</code> and imports the real CSS entry, <code>teacss/astro</code> injects the generated sheet by default, <code>teacss/postcss</code> transforms CSS, and <code>teacss/bun</code> exposes a Bun
          build plugin.
        </p>
      </UsingStep>

      <UsingStep n={4} title="Write classes">
        <p className="using-p">
          Utilities read like declarations. Start with a property and value, then append conditions with <code>@</code>:
        </p>
        <UsingCode>{`<button class="p:4 bg-color:red-500 text-color:white bg-color:red-600@hover@md">\n  Submit\n</button>`}</UsingCode>
        <div className="using-grid">
          <UsingCard title="Property and value">
            <code>p:4</code> means padding from the spacing scale. <code>bg-color:red-500</code> means background-color from the red palette.
          </UsingCard>
          <UsingCard title="Conditions">
            <code>bg-color:red-600@hover@md</code> means hover and the md breakpoint must both be true.
          </UsingCard>
          <UsingCard title="Runtime classes">
            Use <code>cn("p:4", active && "bg-color:red-500")</code> when a component needs conditional class strings.
          </UsingCard>
        </div>
        <p className="using-note">
          Think CSS first: TeaCSS prefers predictable <code>property:value</code> tokens over short aliases. That makes the generated output easier for a beginner, a reviewer, and an LLM to predict.
        </p>
      </UsingStep>
    </div>
  );
}
