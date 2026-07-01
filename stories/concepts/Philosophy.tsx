// concepts/philosophy - beginner mental model for TeaCSS.

import { UsingCard, UsingCode, UsingStep, usingStyles } from "../using/Using";

const pipeline = [
  ["Scan source", "Find class strings inside the files matched by @source."],
  ["Parse token", "Split property, value, !important, and @ conditions."],
  ["Resolve conditions", "Turn @hover, @md, @group-hover, and selectors into CSS context."],
  ["Normalize order", "Keep equivalent condition chains predictable before CSS is emitted."],
  ["Match rules", "Ask the active preset what CSS this token should emit."],
  ["Generate CSS", "Escape the class selector and write the declarations into the stylesheet."],
  ["Power tooling", "Let the editor and docs explain the same tokens the generator uses."],
] as const;

export function Philosophy() {
  return (
    <div className="using-root">
      <style>{usingStyles}</style>

      <h1 className="using-title">TeaCSS philosophy</h1>
      <p className="using-lead">
        TeaCSS is an atomic CSS toolkit built around one rule: <span className="using-strong">predictability over brevity</span>. A utility should look enough like CSS that a beginner, a reviewer, or an LLM can guess the generated output without memorizing hidden exceptions.
      </p>

      <UsingStep n={1} title="A token reads like one CSS idea">
        <p className="using-p">
          The core shape is <code>(property:value | keyword)[!](@cond)*</code>. Write the declaration first, then optional priority, then optional conditions.
        </p>
        <UsingCode>{`p:4\nbg-color:red-500\nbg-color:red-500!\nbg-color:red-500@hover@md\n{p:4;text-color:white;bg-color:red-500}@hover`}</UsingCode>
        <div className="using-grid">
          <UsingCard title="property:value">
            <code>bg-color:red-500</code> maps to the CSS property <code>background-color</code> and a palette value.
          </UsingCard>
          <UsingCard title="keyword">
            Some single words are real utilities too, such as <code>flex</code>, <code>grid</code>, <code>hidden</code>, and <code>sr-only</code>.
          </UsingCard>
          <UsingCard title="@ conditions">
            <code>@hover@md</code> means both conditions apply. There is no OR inside one token.
          </UsingCard>
        </div>
      </UsingStep>

      <UsingStep n={2} title="Configuration stays in CSS">
        <p className="using-p">
          Application setup lives in the CSS entry. There is no <code>teacss.config.*</code> for app authors, and there is no implicit default preset. This keeps the project state visible to build tools, the CLI, and the editor.
        </p>
        <UsingCode>{`@preset "@teacss/preset-standard";\n@source "./src/**/*.{ts,tsx}";\n@custom {\n  --color-brand-500: #7c3aed;\n}\n@teacss;`}</UsingCode>
      </UsingStep>

      <UsingStep n={3} title="The pipeline is intentionally boring">
        <p className="using-p">TeaCSS keeps parsing, conditions, matching, and generation separate. That is why a token can be explained step by step instead of by special cases.</p>
        <table className="using-table">
          <thead>
            <tr>
              <th>Stage</th>
              <th>Beginner meaning</th>
            </tr>
          </thead>
          <tbody>
            {pipeline.map(([stage, meaning]) => (
              <tr key={stage}>
                <td>{stage}</td>
                <td>{meaning}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </UsingStep>

      <UsingStep n={4} title="Choose the right level of reuse">
        <table className="using-table">
          <thead>
            <tr>
              <th>Need</th>
              <th>Use</th>
              <th>Example</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>One declaration</td>
              <td>Utility token</td>
              <td>
                <code>p:4</code>
              </td>
            </tr>
            <tr>
              <td>One-off raw CSS value</td>
              <td>Bracket value</td>
              <td>
                <code>w:[17rem]</code>
              </td>
            </tr>
            <tr>
              <td>Repeated value</td>
              <td>CSS custom property</td>
              <td>
                <code>m:$gap|1rem</code>
              </td>
            </tr>
            <tr>
              <td>Repeated component class string</td>
              <td>
                <code>cn</code>
              </td>
              <td>
                <code>cn("p:4", active &amp;&amp; "bg-color:red-500")</code>
              </td>
            </tr>
            <tr>
              <td>Named CSS component</td>
              <td>
                <code>@apply</code>
              </td>
              <td>
                <code>.button {"{ @apply p:4 bg-color:red-500; }"}</code>
              </td>
            </tr>
          </tbody>
        </table>
        <p className="using-note">The design tradeoff is deliberate: TeaCSS is a little more explicit at the keyboard so it is much more predictable in code review, generation, and maintenance.</p>
      </UsingStep>
    </div>
  );
}
