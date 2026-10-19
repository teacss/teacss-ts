import { DemoCanvas } from "@teacss/storybooks/standard/DemoCanvas";
import { ROLE_DEFAULTS } from "../../../packages-presets/preset-standard/src/themes/roles";
import { SpacingPreview, ThemePreview, themeEntry } from "./ThemePreview";

const roles = {
  primary: "Emphasis, key actions and brand accents.",
  neutral: "Page surfaces, component structure, borders and ordinary text.",
  focused: "The current interaction focus; follows neutral by default.",
  success: "Successful outcomes and confirmation.",
  warning: "Attention and actions that need care.",
  failure: "Errors and failed operations.",
  general: "Informational state without success, warning or failure.",
};
const bands = [
  ["100 / 150", "Page / subtle surfaces", "bg-color:neutral-100 · bg-color:neutral-150"],
  ["200 / 300 / 400", "Ordinary / hovered / pressed control fills", "bg-color:neutral-200 · bg-color:neutral-300@hover · bg-color:neutral-400@active"],
  ["500 / 600 / 700", "Subtle / normal / hovered borders", "border-color:neutral-500 · border-color:neutral-600 · border-color:neutral-700@hover"],
  ["800 / 850", "Raw solid / hovered solid fills", "bg-color:primary-800 · bg-color:primary-850@hover"],
  ["900 / 950", "Supporting / high-contrast text", "text-color:neutral-900 · text-color:neutral-950"],
];
const code = "m:0 p:4 material-sunken rd:2x text-color:neutral-950 prose-2x-mono white-space:pre-wrap overflow-wrap:anywhere";
const section = "d:grid gap:4 p-y:5 border-b-width:1 border-color:neutral-500";
const cell = "p:3 text-align:left vertical-align:top border-b-width:1 border-color:neutral-500";
const link = "text-color:primary-900 decoration-line:underline outline-offset:2";
const component = `<button class="btn bg-color:primary-900 text-color:neutral-100
  bg-color:primary-950@hover bg-color:primary-950@active">
  Save changes
</button>
<p class="bg-color:success-200 text-color:success-950">
  Success — Your changes have been saved.
</p>`;
const root = `<html data-css-primary="blue" data-css-neutral="slate"
  data-css-success="green" data-css-warning="yellow"
  data-css-failure="ruby" data-css-general="cyan" data-css-appearance="dark">`;

export function ThemeReference() {
  return (
    <DemoCanvas title="theme" intro="Primary creates emphasis. Neutral builds the interface. Semantic colors communicate state." examplesNote="Build components with seven role palettes, choose steps by purpose, then change palette selections centrally.">
      <section className={section}>
        <h3 className="m:0 font-weight:6x">Write components with role colors</h3>
        <p className="m:0">
          Use the seven predefined role colors throughout reusable components. Keep physical palette names, hex values and other raw colors in central theme configuration. Use numbered role steps directly; do not introduce background, hover or component color aliases. Official supplies component structure and adds no
          color tokens. Use Official button variants and materials for the interface design.
        </p>
        <p className="m:0">This keeps component classes stable: changing the role selections updates surfaces, actions, text and states together.</p>
        <p className="m:0">
          Primary defaults to {ROLE_DEFAULTS.primary}; neutral defaults to {ROLE_DEFAULTS.neutral}. Ink supplies near-black solid fills in light mode and near-white solid fills in dark mode, while its 900/950 steps provide supporting and high-contrast text.
        </p>
        <div className="overflow-x:auto">
          <table className="w:100% border-collapse:collapse">
            <caption className="text-align:left font-weight:6x">Seven roles, in display order</caption>
            <thead>
              <tr>
                {["Role", "Default", "Use"].map((heading) => (
                  <th key={heading} scope="col" className={cell}>
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Object.entries(roles).map(([role, use]) => (
                <tr key={role}>
                  <th scope="row" className={cell}>
                    {role}
                  </th>
                  <td className={cell}>{ROLE_DEFAULTS[role as keyof typeof ROLE_DEFAULTS]}</td>
                  <td className={cell}>{use}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className={section}>
        <h3 className="m:0 font-weight:6x">Choose steps by palette purpose</h3>
        <p className="m:0">All seven roles share the palette’s twelve steps. Choose the role for meaning and the step for usage. Keep the same steps in light and dark modes; the palette supplies the mode values.</p>
        <div className="overflow-x:auto">
          <table className="w:100% border-collapse:collapse">
            <caption className="text-align:left font-weight:6x">Palette usage bands</caption>
            <thead>
              <tr>
                {["Steps", "Purpose", "Role-based examples"].map((heading) => (
                  <th key={heading} scope="col" className={cell}>
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bands.map(([steps, purpose, example]) => (
                <tr key={steps}>
                  <th scope="row" className={cell}>
                    {steps}
                  </th>
                  <td className={cell}>{purpose}</td>
                  <td className={cell}>
                    <code>{example}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="m:0">
          These bands describe palette capabilities. Ordinary controls use neutral; selected items may use primary-200 with a visible selection marker. The one main action uses btn btn--primary: primary-900 with neutral-100 text and primary-950 on hover. Raw 800/850 fills remain available with the family’s 000
          foreground; they are not the recommended primary-button design. Recheck contrast after changing palettes.
        </p>
        <p className="m:0">Use focused-900 for a visible focus outline with an explicit style and width. Subtle borders are decorative; use a stronger 900 step for control boundaries that need more contrast. State colors should accompany a label or icon, as in the examples below.</p>
        <a className={link} href="/?path=/story/concepts-palette--palette">
          Read the full palette reference
        </a>
      </section>
      <section className={section}>
        <h3 className="m:0 font-weight:6x">Keep component classes stable</h3>
        <pre className={code}>
          <code>{component}</code>
        </pre>
        <p className="m:0">Official button variants and materials apply the design’s role steps to components such as btn, card and alert. The number identifies the use, and @hover or @active identifies the condition. Keep palette selection outside reusable components so they follow the site’s theme.</p>
      </section>
      <section className={section}>
        <h3 className="m:0 font-weight:6x">Switch palettes without rewriting components</h3>
        <p className="m:0">Declare available physical palettes once in the CSS entry. Lists enable choices; they do not change defaults. The site binds focus once with @custom focused; its default follows neutral.</p>
        <pre className={code}>
          <code>{themeEntry}</code>
        </pre>
        <ThemePreview />
      </section>
      <section className={section}>
        <h3 className="m:0 font-weight:6x">Scale page distances</h3>
        <pre className={code}>
          <code>{'<html class="$spacing:0.125rem@sm">'}</code>
        </pre>
        <SpacingPreview />
      </section>
      <section className={section}>
        <h3 className="m:0 font-weight:6x">Apply the theme at the root</h3>
        <pre className={code}>
          <code>{root}</code>
        </pre>
        <p className="m:0">A theme switcher sets these attributes on html. Every descendant follows that root selection; role and scheme attributes on other elements are ignored. Independent light and dark previews use separate iframe documents.</p>
        <p className="m:0">Empty, unknown or undeclared root selections use the configured default. Focused follows neutral by default; an explicitly selected focused palette is independent. Removing a root attribute restores its default.</p>
        <p className="m:0">On-demand preflight includes consumed steps and all alternatives declared in the CSS entry. Disabling preflight leaves variable definitions to application CSS. Palette selection changes colors only; global spacing, radii and shadow templates stay shared.</p>
        <p className="m:0">Configure existing global scales centrally with @custom, for example @custom &#123; --radius-4x: 0.75rem; &#125;. @custom dark is a theme-level color override, not a place to introduce component-specific color tokens.</p>
        <div className="d:flex flex-wrap:wrap gap:4">
          <a className={link} href="https://www.w3.org/TR/css-variables-1/" target="_blank" rel="noreferrer">
            W3C CSS custom properties
          </a>
        </div>
      </section>
    </DemoCanvas>
  );
}
