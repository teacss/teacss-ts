// started/editors — editor setup and language tooling overview.

import { UsingCode, UsingStep, usingStyles } from "./Using";

const presetPackage = "@teacss" + "/" + "preset-standard";
const sourceGlob = "./src/**/*." + "{ts,tsx}";
const cssEntryExample = ["/* index.css */", '@preset "' + presetPackage + '";', '@source "' + sourceGlob + '";', "@teacss;"].join("\n");

export function Editors() {
  return (
    <div className="using-root">
      <style>{usingStyles}</style>

      <h1 className="using-title">Editors</h1>
      <p className="using-lead">TeaCSS editor support reads the same CSS entry as the build pipeline, then uses the language server to confirm real utilities before showing completions, hovers, colors, references, and token highlighting.</p>

      <UsingStep n={1} title="Use the VS Code extension">
        <p className="using-p">
          The workspace includes <code>@teacss/vscode</code>, which bundles the TeaCSS language server and engine. Projects do not need extra local editor dependencies.
        </p>
        <UsingCode>{`bun run --filter @teacss/vscode build\ncode --extensionDevelopmentPath=packages-integrations/vscode packages-integrations/vscode/demo`}</UsingCode>
      </UsingStep>

      <UsingStep n={2} title="Keep the CSS entry discoverable">
        <p className="using-p">
          Editor intelligence starts from <code>index.css</code> or <code>src/index.css</code>, matching the build setup.
        </p>
        <UsingCode>{cssEntryExample}</UsingCode>
      </UsingStep>

      <UsingStep n={3} title="Tune editor behavior">
        <p className="using-p">The VS Code extension exposes focused settings for syntax coloring, completion matching, color previews, and workspace roots.</p>
        <UsingCode>{`{\n  "teacss.syntaxHighlight": true,\n  "teacss.colorPreview": false,\n  "teacss.autocomplete.matchType": "prefix",\n  "teacss.root": null\n}`}</UsingCode>
      </UsingStep>
    </div>
  );
}
