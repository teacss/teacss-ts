// concepts/installation - install, configure the CSS entry, add the build
// plugin, write classes.

import {
  cssEntryExample,
  GuideCard,
  GuideChoice,
  GuideChoiceGrid,
  GuideCode,
  GuideFlow,
  GuideGrid,
  GuideHeader,
  GuideLead,
  GuideNote,
  GuidePage,
  GuideParagraph,
  GuideSectionLabel,
  GuideSplit,
  GuideStack,
  GuideStep,
  GuideSummary,
  GuideTable,
  GuideW3cLink,
  packageEntryExample,
} from "@teacss/storybooks/standard/GuideDocs";

const setupSummary = [
  {
    label: "package",
    value: "teacss",
    copy: (
      <>
        CLI and development-facing preset exports; runtime helpers live in <code>@teacss/classes</code>.
      </>
    ),
  },
  {
    label: "config",
    value: "CSS entry",
    copy: (
      <>
        No <code>teacss.config.*</code>; use <code>@presets</code>, <code>@source</code>, and <code>@teacss</code>.
      </>
    ),
  },
  { label: "build", value: "plugin", copy: "Vite, Rsbuild, Astro, PostCSS, Bun, or the CLI." },
  {
    label: "syntax",
    value: "property:value",
    copy: (
      <>
        Add <code>!</code> and chained <code>@</code> conditions only when needed.
      </>
    ),
  },
] as const;

export function Using() {
  return (
    <GuidePage>
      <GuideHeader eyebrow="Started / installation" title="installation">
        <GuideLead>
          Set up TeaCSS in four predictable pieces: install the package, declare a CSS entry, connect the build integration, then write class strings that read like CSS declarations. The CSS entry follows ordinary stylesheet parsing defined by{" "}
          <GuideW3cLink href="https://www.w3.org/TR/css-syntax-3/">W3C CSS Syntax</GuideW3cLink>.
        </GuideLead>
        <GuideSummary ariaLabel="TeaCSS setup summary" items={setupSummary} />
      </GuideHeader>

      <GuideStep n={1} title="Install the package" first>
        <GuideParagraph>
          Install the adapter and host used by the build, plus each preset package the CSS entry names, as development dependencies. Add <code>@teacss/classes</code> as an application dependency when components use <code>cn</code> or <code>recipe</code>. Each build adapter is owned and imported through its direct{" "}
          <code>@teacss/*</code> package.
        </GuideParagraph>
        <GuideChoiceGrid>
          <GuideChoice
            title="Vite adapter"
            copy={
              <>
                This Vite example installs the <code>@teacss/vite</code> adapter and the Standard preset.
              </>
            }
          >
            <GuideCode language="shell">{`bun add -d @teacss/vite@ts vite @teacss/preset-standard@ts`}</GuideCode>
          </GuideChoice>
          <GuideChoice title="Standalone CSS output" ariaLabel="Standalone CLI" copy="Use this path for a watched CSS file, design-system package, or no-bundler workflow.">
            <GuideCode language="shell">{`bun add -d @teacss/cli@ts @teacss/preset-standard@ts\nbun run teacss-cli "src/**/*.{ts,tsx,html}" -o tea.css --watch`}</GuideCode>
          </GuideChoice>
        </GuideChoiceGrid>
        <GuideNote>
          For runtime class composition, install <code>@teacss/classes@ts</code> separately and import helpers from that package. These are the TypeScript builds on the <code>ts</code> tag; plain versions of the adapter names and the <code>teacss</code> command are the Rust builds from teacss-rs.
        </GuideNote>
      </GuideStep>

      <GuideStep n={2} title="Declare the CSS entry">
        <GuideSplit>
          <GuideStack>
            <GuideParagraph>
              TeaCSS has{" "}
              <strong>
                no <code>teacss.config.*</code> file
              </strong>
              . The CSS entry is the contract for presets, source files, generated output, and theme variables.
            </GuideParagraph>
            <GuideFlow ariaLabel="CSS entry requirements" items={["@presets", "@source", "@teacss", "@custom optional"]} />
            <GuideParagraph>
              Add theme values with <code>@custom &#123; ... &#125;</code>. The names are real CSS custom properties, so <code>--color-brand-500</code> makes <code>bg-color:brand-500</code> available.
            </GuideParagraph>
          </GuideStack>
          <GuideCode>{cssEntryExample}</GuideCode>
        </GuideSplit>
        <GuideSectionLabel>Custom entry path</GuideSectionLabel>
        <GuideSplit>
          <GuideParagraph>
            The default discovery order is <code>./index.css</code> then <code>./src/index.css</code>. In a monorepo or unusual folder layout, set an explicit entry in <code>package.json</code>.
          </GuideParagraph>
          <GuideCode>{packageEntryExample}</GuideCode>
        </GuideSplit>
      </GuideStep>

      <GuideStep n={3} title="Connect the build integration">
        <GuideParagraph>
          Register the installed integration for your host by importing its direct <code>@teacss/*</code> package. With Vite, import <code>@teacss/vite</code>, then import the generated virtual stylesheet once from the app entry.
        </GuideParagraph>
        <GuideSplit>
          <GuideCode>{`// vite.config.ts\nimport { defineConfig } from "vite";\nimport { pluginTeacss } from "@teacss/vite";\n\nexport default defineConfig({\n  plugins: [pluginTeacss()],\n});`}</GuideCode>
          <GuideCode>{`// your entry, once\nimport "virtual:teacss.css";`}</GuideCode>
        </GuideSplit>
        <GuideTable ariaLabel="TeaCSS build integrations">
          <thead>
            <tr>
              <th>Integration</th>
              <th>Use it for</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>@teacss/vite</code>
              </td>
              <td>Vite apps that can import the generated virtual stylesheet.</td>
            </tr>
            <tr>
              <td>
                <code>@teacss/rsbuild</code>
              </td>
              <td>Rsbuild apps that import the real CSS entry.</td>
            </tr>
            <tr>
              <td>
                <code>@teacss/astro</code>, <code>@teacss/postcss</code>, <code>@teacss/bun</code>
              </td>
              <td>Astro integration, CSS transforms, or Bun build plugins.</td>
            </tr>
          </tbody>
        </GuideTable>
      </GuideStep>

      <GuideStep n={4} title="Write classes">
        <GuideParagraph>
          Utilities read like declarations. Start with a property and value, then append <code>!</code> or <code>@</code> conditions when the CSS needs them.
        </GuideParagraph>
        <GuideCode>{`<button class="p:4 bg-color:red-500 text-color:white bg-color:red-600@hover@md">\n  Submit\n</button>`}</GuideCode>
        <GuideGrid>
          <GuideCard title="Property and value">
            <code>p:4</code> means padding from the spacing scale. <code>bg-color:red-500</code> means background-color from the red palette.
          </GuideCard>
          <GuideCard title="Conditions">
            <code>bg-color:red-600@hover@md</code> means hover and the md breakpoint must both be true.
          </GuideCard>
          <GuideCard title="Runtime classes">
            Import <code>cn</code> from <code>@teacss/classes</code> when a component needs conditional class strings.
          </GuideCard>
        </GuideGrid>
        <GuideNote>
          Mental model: one class = one declaration + optional <code>!important</code> + a chain of <code>@</code> conditions. TeaCSS prefers predictable <code>property:value</code> tokens over short aliases.
        </GuideNote>
      </GuideStep>
    </GuidePage>
  );
}
