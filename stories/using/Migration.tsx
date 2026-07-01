// started/migration - beginner migration notes for switching existing utility
// markup to TeaCSS.

import { UsingCard, UsingCode, UsingStep, usingStyles } from "./Using";

const examples = [
  ["Padding", "p-4", "p:4"],
  ["Logical spacing", "px-4 py-2", "px:4 py:2"],
  ["Negative margin", "-mt-2", "mt:-2"],
  ["Text color", "text-red-500", "text-color:red-500"],
  ["Hover color", "hover:bg-red-600", "bg-color:red-600@hover"],
  ["Responsive display", "md:flex", "flex@md"],
  ["Arbitrary width", "w-[17rem]", "w:[17rem]"],
  ["Group state", "group-hover:text-blue-500", "text-color:blue-500@group-hover"],
] as const;

export function MigrationGuide() {
  return (
    <div className="using-root">
      <style>{usingStyles}</style>

      <h1 className="using-title">Switching to TeaCSS</h1>
      <p className="using-lead">
        You do not need a big rewrite. Add TeaCSS beside your current CSS, migrate one component at a time, and translate each utility by asking: <span className="using-strong">which CSS property is this?</span>
      </p>

      <UsingStep n={1} title="Start with a safe parallel setup">
        <ul className="using-list">
          <li>
            Install <code>teacss</code> and add a CSS entry with <code>@preset</code>, <code>@source</code>, and <code>@teacss</code>.
          </li>
          <li>Keep your existing CSS or utility framework while you migrate the first component.</li>
          <li>
            Point <code>@source</code> only at the files you want TeaCSS to scan.
          </li>
          <li>Delete old utilities only after the component looks the same in the browser.</li>
        </ul>
      </UsingStep>

      <UsingStep n={2} title="Translate by grammar, not memory">
        <p className="using-p">
          TeaCSS keeps CSS-like meaning visible. Tailwind-style prefixes become TeaCSS <code>property:value</code> tokens; variants move to the end as <code>@condition</code> suffixes.
        </p>
        <table className="using-table">
          <thead>
            <tr>
              <th>Meaning</th>
              <th>Before</th>
              <th>TeaCSS</th>
            </tr>
          </thead>
          <tbody>
            {examples.map(([meaning, before, after]) => (
              <tr key={meaning}>
                <td>{meaning}</td>
                <td>
                  <code>{before}</code>
                </td>
                <td>
                  <code>{after}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </UsingStep>

      <UsingStep n={3} title="Remember the four syntax changes">
        <div className="using-grid">
          <UsingCard title="Colon, not dash">
            Write <code>p:4</code>, <code>pt:2</code>, <code>bg-color:red-500</code>.
          </UsingCard>
          <UsingCard title="Conditions at the end">
            Write <code>bg-color:red-600@hover@md</code> for hover at md and up.
          </UsingCard>
          <UsingCard title="Negative on the value">
            Write <code>mt:-2</code>, not <code>-mt:2</code>.
          </UsingCard>
          <UsingCard title="Arbitrary values stay bracketed">
            Write <code>w:[17rem]</code> and use <code>_</code> for spaces inside brackets.
          </UsingCard>
        </div>
      </UsingStep>

      <UsingStep n={4} title="Use TeaCSS reuse tools deliberately">
        <p className="using-p">Start with plain class strings. When repetition appears, choose the smallest reuse tool that keeps the output predictable.</p>
        <UsingCode>{`// Runtime class merging in components\nimport { cn } from "teacss";\n\n<button className={cn("p:4 text-color:white", active && "bg-color:red-500")} />`}</UsingCode>
        <UsingCode>{`/* CSS-level reuse */\n.button {\n  @apply inline-flex p:4 rounded:2x bg-color:red-500 text-color:white;\n}\n\n.button:hover {\n  @apply bg-color:red-600;\n}`}</UsingCode>
        <p className="using-note">
          Local grouping is only for nearby repeated conditions: <code>{"{p:4;text-color:white;bg-color:red-500}@hover"}</code> expands to three hover utilities and does not create a new abstraction.
        </p>
      </UsingStep>
    </div>
  );
}
