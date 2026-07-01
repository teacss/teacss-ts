// started/installation - install, configure the CSS entry, add the build
// plugin, write classes. Code samples are plain text.

import { cssEntryExample, GuideCard, GuideCode, GuidePage, GuideStep, packageEntryExample } from "../_shared/GuideDocs";

export function Using() {
  return (
    <GuidePage>
      <h1 className="guide-title">Using TeaCSS</h1>
      <p className="guide-lead">
        TeaCSS is a colon-syntax atomic CSS toolkit. Every class reads like a CSS declaration, and all state / responsive / relational conditions hang off one <code>@</code> axis. The mental model:
      </p>
      <p className="guide-lead">
        <strong>
          one class = one declaration + optional <code>!important</code> + a chain of <code>@</code> conditions.
        </strong>
      </p>

      <GuideStep n={1} title="Install">
        <p className="guide-p">
          For application code, start with the all-in-one <code>teacss</code> package. It exposes the runtime <code>cn</code> helper plus build integration subpaths such as <code>teacss/vite</code>, <code>teacss/rsbuild</code>, <code>teacss/astro</code>, <code>teacss/postcss</code>, <code>teacss/bun</code>, and{" "}
          <code>teacss/preset-standard</code>.
        </p>
        <div className="guide-tabs">
          <span className="guide-tab">npm</span>
          <span className="guide-tab">pnpm</span>
          <span className="guide-tab">bun</span>
        </div>
        <GuideCode>{`npm install teacss\n# or\npnpm add teacss\n# or\nbun add teacss`}</GuideCode>
        <p className="guide-p">If you are generating a standalone CSS file without a bundler, add the separate CLI package too:</p>
        <GuideCode>{`bun add -d @teacss/cli\nteacss "src/**/*.{ts,tsx,html}" -o tea.css --watch`}</GuideCode>
      </GuideStep>

      <GuideStep n={2} title="Configure the CSS entry">
        <p className="guide-p">
          TeaCSS has{" "}
          <strong>
            no <code>teacss.config.*</code> file
          </strong>
          . All configuration lives in your CSS entry, usually <code>index.css</code>.
        </p>
        <GuideCode>{cssEntryExample}</GuideCode>
        <p className="guide-p">
          The default discovery order is <code>./index.css</code> then <code>./src/index.css</code>. In a monorepo or unusual folder layout, set an explicit entry in <code>package.json</code>:
        </p>
        <GuideCode>{packageEntryExample}</GuideCode>
        <p className="guide-p">
          Add theme values with <code>@custom &#123; ... &#125;</code>. The names are real CSS custom properties, so <code>--color-brand-500</code> makes <code>bg-color:brand-500</code> available.
        </p>
      </GuideStep>

      <GuideStep n={3} title="Add the build plugin">
        <p className="guide-p">Register the integration for your bundler. With Vite, import the virtual stylesheet once from your app entry:</p>
        <GuideCode>{`// vite.config.ts\nimport { defineConfig } from "vite";\nimport { pluginTeacss } from "teacss/vite";\n\nexport default defineConfig({ plugins: [pluginTeacss()] });`}</GuideCode>
        <GuideCode>{`// your entry, once\nimport "virtual:teacss.css";`}</GuideCode>
        <p className="guide-p">
          Other integrations keep the same idea but match the host: <code>teacss/rsbuild</code> registers <code>pluginTeacss()</code> and imports the real CSS entry, <code>teacss/astro</code> injects the generated sheet by default, <code>teacss/postcss</code> transforms CSS, and <code>teacss/bun</code> exposes a Bun
          build plugin.
        </p>
      </GuideStep>

      <GuideStep n={4} title="Write classes">
        <p className="guide-p">
          Utilities read like declarations. Start with a property and value, then append conditions with <code>@</code>:
        </p>
        <GuideCode>{`<button class="p:4 bg-color:red-500 text-color:white bg-color:red-600@hover@md">\n  Submit\n</button>`}</GuideCode>
        <div className="guide-grid">
          <GuideCard title="Property and value">
            <code>p:4</code> means padding from the spacing scale. <code>bg-color:red-500</code> means background-color from the red palette.
          </GuideCard>
          <GuideCard title="Conditions">
            <code>bg-color:red-600@hover@md</code> means hover and the md breakpoint must both be true.
          </GuideCard>
          <GuideCard title="Runtime classes">
            Use <code>cn("p:4", active && "bg-color:red-500")</code> when a component needs conditional class strings.
          </GuideCard>
        </div>
        <p className="guide-note">
          Think CSS first: TeaCSS prefers predictable <code>property:value</code> tokens over short aliases. That makes the generated output easier for a beginner, a reviewer, and an LLM to predict.
        </p>
      </GuideStep>
    </GuidePage>
  );
}
