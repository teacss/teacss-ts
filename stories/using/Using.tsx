// started/installation — install, configure the CSS entry, add the build
// plugin, write classes. The chrome uses `using-*` class names (no colon), so
// the TeaCSS scanner ignores them; code samples are plain text.

import type { ReactNode } from "react";

const mono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
const sans = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";

export const usingStyles = `
.using-root { font-family: ${sans}; color: var(--color-foreground); max-width: 880px; line-height: 1.6; }
.using-title { margin: 0 0 4px; font-size: 22px; font-weight: 650; letter-spacing: -0.02em; }
.using-lead { margin: 0 0 6px; font-size: 14px; color: color-mix(in oklab, currentColor 62%, transparent); max-width: 72ch; }
.using-lead code { font-family: ${mono}; font-size: 12.5px; background: color-mix(in oklab, currentColor 8%, transparent); padding: 1px 5px; }

.using-step { display: grid; grid-template-columns: 30px 1fr; gap: 0 14px; padding: 18px 0; border-top: 1px solid color-mix(in oklab, currentColor 12%, transparent); }
.using-num { width: 26px; height: 26px; display: grid; place-items: center; font-family: ${mono}; font-size: 13px; font-weight: 600; color: var(--color-background); background: var(--color-foreground); }
.using-h { margin: 2px 0 8px; font-size: 16px; font-weight: 620; }
.using-p { margin: 0 0 10px; font-size: 13.5px; color: color-mix(in oklab, currentColor 74%, transparent); }
.using-p code { font-family: ${mono}; font-size: 12px; background: color-mix(in oklab, currentColor 9%, transparent); padding: 1px 5px; white-space: nowrap; }

.using-code { font-family: ${mono}; font-size: 12.5px; line-height: 1.65; background: #2d2a2e; color: #e7e4e8; padding: 12px 15px; margin: 0 0 10px; overflow-x: auto; border: 1px solid color-mix(in oklab, currentColor 10%, transparent); white-space: pre; }

.using-tabs { display: flex; gap: 6px; margin: 0 0 8px; font-family: ${mono}; font-size: 12px; }
.using-tab { padding: 3px 9px; background: color-mix(in oklab, currentColor 8%, transparent); color: color-mix(in oklab, currentColor 70%, transparent); }
`;

export const UsingCode = ({ children }: { children: string }) => <pre className="using-code">{children}</pre>;
const presetPackage = "@teacss" + "/" + "preset-standard";
const sourceGlob = "./src/**/*." + "{ts,tsx}";
const cssEntryExample = ["/* index.css */", '@preset "' + presetPackage + '";   /* required - no implicit default */', '@source "' + sourceGlob + '";       /* what to scan for classes */', "@teacss;                             /* placeholder -> generated utilities */"].join("\n");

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
          The simplest path is the all-in-one <code>teacss</code> package — it bundles the engine, the standard preset, every build integration (Vite / PostCSS / Astro / Rsbuild / Bun), and the <code>teacss</code> CLI.
        </p>
        <div className="using-tabs">
          <span className="using-tab">npm</span>
          <span className="using-tab">bun</span>
        </div>
        <UsingCode>{`npm i -D teacss\n# or\nbun add -d teacss`}</UsingCode>
        <p className="using-p">
          Or install only what you need: <code>@teacss/core</code> + <code>{presetPackage}</code> + the integration you use (e.g. <code>@teacss/vite</code>).
        </p>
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
          Add a theme with a <code>@custom &#123; … &#125;</code> block (native CSS custom properties), e.g. <code>--color-brand-500: #7c3aed;</code> to extend the palette.
        </p>
      </UsingStep>

      <UsingStep n={3} title="Add the build plugin">
        <p className="using-p">Register the integration for your bundler and import the generated stylesheet once. Vite:</p>
        <UsingCode>{`// vite.config.ts\nimport { defineConfig } from "vite";\nimport { pluginTeacss } from "teacss/vite";\n\nexport default defineConfig({ plugins: [pluginTeacss()] });`}</UsingCode>
        <UsingCode>{`// your entry, once\nimport "virtual:teacss.css";`}</UsingCode>
        <p className="using-p">
          Other integrations use the same named export: <code>teacss/postcss</code>, <code>teacss/astro</code>, <code>teacss/rsbuild</code>, <code>teacss/bun</code> — all <code>pluginTeacss</code>. No bundler? Use the CLI: <code>{`npx teacss "src/**/*" -o tea.css --watch`}</code>.
        </p>
      </UsingStep>

      <UsingStep n={4} title="Write classes">
        <p className="using-p">
          Utilities read like declarations; conditions attach with <code>@</code>:
        </p>
        <UsingCode>{`<!-- padding · palette color on hover, at md and up -->\n<div class="p:4x bg-color:red-500@hover@md"></div>`}</UsingCode>
      </UsingStep>
    </div>
  );
}
