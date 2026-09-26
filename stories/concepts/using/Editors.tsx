// concepts/editors - editor setup and language tooling overview.

import { GuideCard, GuideCode, GuideGrid, GuideHeader, GuideLead, GuideList, GuidePage, GuideParagraph, GuideStep, GuideTable, GuideW3cLink, minimalCssEntryExample, packageEntryExample } from "@teacss/storybooks/standard/GuideDocs";

export function Editors() {
  return (
    <GuidePage>
      <GuideHeader eyebrow="concepts / editors" title="editors">
        <GuideLead>
          TeaCSS editor support reads the same CSS entry as the build pipeline. That means completions, hover previews, color swatches, references, and token highlighting are based on the utilities your project can actually generate. Its declaration-aware highlighting follows the token model defined by{" "}
          <GuideW3cLink href="https://www.w3.org/TR/css-syntax-3/">W3C CSS Syntax</GuideW3cLink>.
        </GuideLead>
      </GuideHeader>

      <GuideStep n={1} title="Enable TeaCSS language support" first>
        <GuideParagraph>Use the TeaCSS VS Code extension when it is available in your workspace or distributed by your team. The extension bundles the language server and engine, so your app does not need local editor-only dependencies.</GuideParagraph>
        <GuideGrid>
          <GuideCard title="Completion">Suggested tokens come from your configured presets and source files, not from a static Tailwind-style list.</GuideCard>
          <GuideCard title="Hover preview">
            Hover a token such as <code>p:4</code> or <code>bg-color:red-500@hover</code> to see the CSS it emits.
          </GuideCard>
          <GuideCard title="Token coloring">
            The editor colors property, value, <code>@</code> condition, <code>!</code>, <code>$</code>, and bracket parts separately.
          </GuideCard>
        </GuideGrid>
      </GuideStep>

      <GuideStep n={2} title="Keep the CSS entry discoverable">
        <GuideParagraph>
          Editor intelligence starts from <code>index.css</code> or <code>src/index.css</code>, matching the build setup. Keep the same required directives in that file:
        </GuideParagraph>
        <GuideCode>{minimalCssEntryExample}</GuideCode>
        <GuideParagraph>
          If your CSS entry lives elsewhere, use the same explicit <code>package.json</code> entry as the build pipeline:
        </GuideParagraph>
        <GuideCode>{packageEntryExample}</GuideCode>
      </GuideStep>

      <GuideStep n={3} title="Tune editor behavior">
        <GuideParagraph>The VS Code extension exposes focused settings for syntax coloring, completion matching, color previews, rem-to-px hints, and workspace roots.</GuideParagraph>
        <GuideCode>{`{\n  "teacss.syntaxHighlight": true,\n  "teacss.colorPreview": false,\n  "teacss.autocomplete.matchType": "prefix",\n  "teacss.root": null\n}`}</GuideCode>
        <GuideTable ariaLabel="TeaCSS editor settings">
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
        </GuideTable>
      </GuideStep>

      <GuideStep n={4} title="Troubleshoot empty completions">
        <GuideList>
          <li>
            Confirm the CSS entry includes <code>@presets</code>, at least one <code>@source</code>, and <code>@teacss</code>.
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
        </GuideList>
      </GuideStep>
    </GuidePage>
  );
}
