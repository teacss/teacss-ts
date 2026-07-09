// concept/installation - install, configure the CSS entry, add the build
// plugin, write classes.

import { cssEntryExample, GuideCard, GuideCode, GuidePage, GuideStep, GuideW3cLink, packageEntryExample } from "../_shared/GuideDocs";

export function Using() {
  return (
    <GuidePage>
      <header className="guide-header">
        <p className="guide-eyebrow">Started / installation</p>
        <h1 className="guide-title">installation</h1>
        <p className="guide-lead">
          Set up TeaCSS in four predictable pieces: install the package, declare a CSS entry, connect the build integration, then write class strings that read like CSS declarations. The CSS entry follows ordinary stylesheet parsing defined by{" "}
          <GuideW3cLink href="https://www.w3.org/TR/css-syntax-3/">W3C CSS Syntax</GuideW3cLink>.
        </p>
        <section className="guide-summary" aria-label="TeaCSS setup summary">
          <div className="guide-summary-item">
            <span className="guide-summary-label">package</span>
            <strong className="guide-summary-value">teacss</strong>
            <p className="guide-summary-copy">
              Runtime <code>cn</code>, integrations, and the standard preset.
            </p>
          </div>
          <div className="guide-summary-item">
            <span className="guide-summary-label">config</span>
            <strong className="guide-summary-value">CSS entry</strong>
            <p className="guide-summary-copy">
              No <code>teacss.config.*</code>; use <code>@preset</code>, <code>@source</code>, and <code>@teacss</code>.
            </p>
          </div>
          <div className="guide-summary-item">
            <span className="guide-summary-label">build</span>
            <strong className="guide-summary-value">plugin</strong>
            <p className="guide-summary-copy">Vite, Rsbuild, Astro, PostCSS, Bun, or the CLI.</p>
          </div>
          <div className="guide-summary-item">
            <span className="guide-summary-label">syntax</span>
            <strong className="guide-summary-value">property:value</strong>
            <p className="guide-summary-copy">
              Add <code>!</code> and chained <code>@</code> conditions only when needed.
            </p>
          </div>
        </section>
      </header>

      <GuideStep n={1} title="Install the package">
        <p className="guide-p">
          Most applications only need <code>teacss</code>. Add <code>@teacss/cli</code> only when you want to generate a standalone CSS file without a bundler.
        </p>
        <div className="guide-choice-grid">
          <section className="guide-choice" aria-label="Application package">
            <h4 className="guide-choice-title">Application package</h4>
            <p className="guide-choice-copy">
              Includes the runtime <code>cn</code> helper, integration subpaths, and <code>teacss/preset-standard</code>.
            </p>
            <GuideCode language="shell">{`npm install teacss\n# or\nbun add teacss`}</GuideCode>
          </section>
          <section className="guide-choice" aria-label="Standalone CLI">
            <h4 className="guide-choice-title">Standalone CSS output</h4>
            <p className="guide-choice-copy">Use this path for a watched CSS file, design-system package, or no-bundler workflow.</p>
            <GuideCode language="shell">{`bun add -d @teacss/cli\nteacss "src/**/*.{ts,tsx,html}" -o tea.css --watch`}</GuideCode>
          </section>
        </div>
      </GuideStep>

      <GuideStep n={2} title="Declare the CSS entry">
        <div className="guide-split">
          <div className="guide-stack">
            <p className="guide-p">
              TeaCSS has{" "}
              <strong>
                no <code>teacss.config.*</code> file
              </strong>
              . The CSS entry is the contract for presets, source files, generated output, and theme variables.
            </p>
            <ul className="guide-flow" aria-label="CSS entry requirements">
              <li>@preset</li>
              <li>@source</li>
              <li>@teacss</li>
              <li>@custom optional</li>
            </ul>
            <p className="guide-p">
              Add theme values with <code>@custom &#123; ... &#125;</code>. The names are real CSS custom properties, so <code>--color-brand-500</code> makes <code>bg-color:brand-500</code> available.
            </p>
          </div>
          <GuideCode>{cssEntryExample}</GuideCode>
        </div>
        <p className="guide-section-label">Custom entry path</p>
        <div className="guide-split">
          <p className="guide-p">
            The default discovery order is <code>./index.css</code> then <code>./src/index.css</code>. In a monorepo or unusual folder layout, set an explicit entry in <code>package.json</code>.
          </p>
          <GuideCode>{packageEntryExample}</GuideCode>
        </div>
      </GuideStep>

      <GuideStep n={3} title="Connect the build integration">
        <p className="guide-p">Register the integration for your host. With Vite, add the plugin and import the generated virtual stylesheet once from the app entry.</p>
        <div className="guide-split">
          <GuideCode>{`// vite.config.ts\nimport { defineConfig } from "vite";\nimport { pluginTeacss } from "teacss/vite";\n\nexport default defineConfig({\n  plugins: [pluginTeacss()],\n});`}</GuideCode>
          <GuideCode>{`// your entry, once\nimport "virtual:teacss.css";`}</GuideCode>
        </div>
        <table className="guide-table">
          <thead>
            <tr>
              <th>Integration</th>
              <th>Use it for</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>teacss/vite</code>
              </td>
              <td>Vite apps that can import the generated virtual stylesheet.</td>
            </tr>
            <tr>
              <td>
                <code>teacss/rsbuild</code>
              </td>
              <td>Rsbuild apps that import the real CSS entry.</td>
            </tr>
            <tr>
              <td>
                <code>teacss/astro</code>, <code>teacss/postcss</code>, <code>teacss/bun</code>
              </td>
              <td>Astro integration, CSS transforms, or Bun build plugins.</td>
            </tr>
          </tbody>
        </table>
      </GuideStep>

      <GuideStep n={4} title="Write classes">
        <p className="guide-p">
          Utilities read like declarations. Start with a property and value, then append <code>!</code> or <code>@</code> conditions when the CSS needs them.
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
          Mental model: one class = one declaration + optional <code>!important</code> + a chain of <code>@</code> conditions. TeaCSS prefers predictable <code>property:value</code> tokens over short aliases.
        </p>
      </GuideStep>
    </GuidePage>
  );
}
