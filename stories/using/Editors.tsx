// started/editors - editor setup and language tooling overview.

import { UsingCard, UsingCode, UsingStep, usingStyles } from "./Using";

const presetPackage = "@teacss" + "/" + "preset-standard";
const sourceGlob = "./src/**/*." + "{ts,tsx}";
const cssEntryExample = ["/* index.css */", '@preset "' + presetPackage + '";', '@source "' + sourceGlob + '";', "@teacss;"].join("\n");

export function Editors() {
  return (
    <div className="using-root">
      <style>{usingStyles}</style>

      <h1 className="using-title">Editors</h1>
      <p className="using-lead">TeaCSS editor support reads the same CSS entry as the build pipeline. That means completions, hover previews, color swatches, references, and token highlighting are based on the utilities your project can actually generate.</p>

      <UsingStep n={1} title="Enable TeaCSS language support">
        <p className="using-p">Use the TeaCSS VS Code extension when it is available in your workspace or distributed by your team. The extension bundles the language server and engine, so your app does not need local editor-only dependencies.</p>
        <div className="using-grid">
          <UsingCard title="Completion">Suggested tokens come from your configured presets and source files, not from a static Tailwind-style list.</UsingCard>
          <UsingCard title="Hover preview">
            Hover a token such as <code>p:4</code> or <code>bg-color:red-500@hover</code> to see the CSS it emits.
          </UsingCard>
          <UsingCard title="Token coloring">
            The editor colors property, value, <code>@</code> condition, <code>!</code>, <code>$</code>, and bracket parts separately.
          </UsingCard>
        </div>
      </UsingStep>

      <UsingStep n={2} title="Keep the CSS entry discoverable">
        <p className="using-p">
          Editor intelligence starts from <code>index.css</code> or <code>src/index.css</code>, matching the build setup. Keep the same required directives in that file:
        </p>
        <UsingCode>{cssEntryExample}</UsingCode>
        <p className="using-p">
          If your CSS entry lives elsewhere, use the same explicit <code>package.json</code> entry as the build pipeline:
        </p>
        <UsingCode>{`{\n  "teacss": {\n    "entry": "./src/styles/tea.css"\n  }\n}`}</UsingCode>
      </UsingStep>

      <UsingStep n={3} title="Tune editor behavior">
        <p className="using-p">The VS Code extension exposes focused settings for syntax coloring, completion matching, color previews, rem-to-px hints, and workspace roots.</p>
        <UsingCode>{`{\n  "teacss.syntaxHighlight": true,\n  "teacss.colorPreview": false,\n  "teacss.autocomplete.matchType": "prefix",\n  "teacss.root": null\n}`}</UsingCode>
        <table className="using-table">
          <thead>
            <tr>
              <th>Setting</th>
              <th>Use it when...</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>teacss.root</code>
              </td>
              <td>Your repo is a monorepo and the extension needs one or more project roots.</td>
            </tr>
            <tr>
              <td>
                <code>teacss.autocomplete.matchType</code>
              </td>
              <td>
                Use <code>prefix</code> for predictable completions or <code>fuzzy</code> when exploring.
              </td>
            </tr>
            <tr>
              <td>
                <code>teacss.colorPreview</code>
              </td>
              <td>
                Enable color swatches beside palette utilities such as <code>bg-color:red-500</code>.
              </td>
            </tr>
            <tr>
              <td>
                <code>teacss.remToPxPreview</code>
              </td>
              <td>Show px equivalents for rem-based spacing and size output in hovers.</td>
            </tr>
          </tbody>
        </table>
      </UsingStep>

      <UsingStep n={4} title="Troubleshoot empty completions">
        <ul className="using-list">
          <li>
            Confirm the CSS entry includes <code>@preset</code>, at least one <code>@source</code>, and <code>@teacss</code>.
          </li>
          <li>
            Make sure the <code>@source</code> glob includes the file you are editing.
          </li>
          <li>
            In a monorepo, set <code>teacss.root</code> to the package folder that owns the CSS entry.
          </li>
          <li>
            Run the TeaCSS <code>Reload</code> command after moving the CSS entry or changing presets.
          </li>
          <li>
            Remember that TeaCSS uses colon syntax: type <code>p:4</code>, not <code>p-4</code>.
          </li>
        </ul>
      </UsingStep>
    </div>
  );
}
