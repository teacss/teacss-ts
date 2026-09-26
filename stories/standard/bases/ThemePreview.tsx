import { useState } from "react";
import { COLOR_ROLES, COLOR_STEPS } from "../../../packages-presets/preset-standard/src/themes/roles";

const choices = {
  primary: ["gray", "gold", "red", "blue"],
  neutral: ["sage", "slate"],
  focused: ["gray", "blue"],
  success: ["jade", "green"],
  warning: ["amber", "yellow"],
  failure: ["red", "ruby"],
  general: ["blue", "cyan"],
};
const defaults = { primary: "", neutral: "", focused: "", success: "", warning: "", failure: "", general: "" };
const alternative = { primary: "blue", neutral: "slate", focused: "", success: "green", warning: "yellow", failure: "ruby", general: "cyan" };
const focus = "outline-style:solid@focus-visible outline-width:2@focus-visible outline-offset:2 outline-color:focused-900@focus-visible";
const action = `min-h:10 p-x:4 p-y:2 rd:2x bg-color:primary-200 bg-color:primary-300@hover bg-color:primary-400@active text-color:primary-950 ${focus}`;
const states = [
  { name: "Success", text: "Your changes have been saved.", colors: "bg-color:success-200 text-color:success-950 border-color:success-500" },
  { name: "Warning", text: "Your session will expire soon.", colors: "bg-color:warning-200 text-color:warning-950 border-color:warning-500" },
  { name: "Failure", text: "The upload could not be completed.", colors: "bg-color:failure-200 text-color:failure-950 border-color:failure-500" },
  { name: "General", text: "You can change these settings later.", colors: "bg-color:general-200 text-color:general-950 border-color:general-500" },
];

export const themeEntry = `@presets "standard";
${COLOR_ROLES.map((role) => `@${role} "${choices[role].join(",")}";`).join("\n")}
@teacss;`;

export function ThemePreview() {
  const [selected, setSelected] = useState(defaults);
  return (
    <div className="d:grid gap:5">
      <div className="d:flex flex-wrap:wrap gap:3">
        <button type="button" className={action} onClick={() => setSelected(alternative)}>
          Apply alternate palette set
        </button>
        <button type="button" className={`min-h:10 p-x:4 p-y:2 rd:2x bg-color:neutral-200 text-color:neutral-950 ${focus}`} onClick={() => setSelected(defaults)}>
          Reset to defaults
        </button>
      </div>
      <fieldset className="d:flex flex-wrap:wrap gap:3">
        <legend className="m-b:2 font-weight:6x">Refine each role</legend>
        {COLOR_ROLES.map((role) => (
          <label key={role} className="d:grid gap:1">
            {role}
            <select aria-label={`${role} palette`} className={`min-h:10 p:2 border-width:1 border-color:neutral-900 bg-color:neutral-100 text-color:neutral-950 ${focus}`} value={selected[role]} onChange={(event) => setSelected((current) => ({ ...current, [role]: event.target.value }))}>
              <option value="">{role === "focused" ? "Follow neutral" : "Default"}</option>
              {choices[role].map((palette) => (
                <option key={palette}>{palette}</option>
              ))}
            </select>
          </label>
        ))}
      </fieldset>
      <p className="m:0">These local regions compare light and dark with identical component classes. The button changes only the role attributes; focus the input or action to see focused follow neutral unless you choose a separate palette.</p>
      <div className="d:grid grid-columns:[repeat(auto-fit,minmax(min(100%,24rem),1fr))] gap:4">
        {(["light", "dark"] as const).map((mode) => (
          <section
            key={mode}
            aria-label={`${mode} theme preview`}
            data-css-mode={mode}
            data-css-primary={selected.primary}
            data-css-neutral={selected.neutral}
            data-css-focused={selected.focused}
            data-css-success={selected.success}
            data-css-warning={selected.warning}
            data-css-failure={selected.failure}
            data-css-general={selected.general}
            className="d:grid gap:4 min-w:0 p:4 rd:3x bg-color:neutral-100 text-color:neutral-950"
          >
            <h4 className="m:0 font-weight:6x">{mode} preview</h4>
            <div className="d:grid gap:4 p:4 rd:2x border-width:1 border-color:neutral-500 bg-color:neutral-150">
              <div>
                <p className="m:0 font-weight:6x">Project settings</p>
                <p className="m:0 text-color:neutral-900">Neutral builds the surface, borders and supporting text.</p>
              </div>
              <label className="d:grid gap:2" htmlFor={`theme-email-${mode}`}>
                Notification email
                <input id={`theme-email-${mode}`} type="email" defaultValue="team@example.com" className={`w:100% min-w:0 min-h:10 p:2 rd:1x border-width:1 border-color:neutral-900 border-color:focused-900@focus-visible bg-color:neutral-100 text-color:neutral-950 ${focus}`} />
              </label>
              <button type="button" className={action}>
                Save changes
              </button>
            </div>
            <div className="d:grid gap:2">
              {states.map((state) => (
                <p key={state.name} className={`m:0 p:3 rd:2x border-width:1 ${state.colors}`}>
                  <strong>{state.name}</strong> — {state.text}
                </p>
              ))}
            </div>
            <details>
              <summary className={`cursor:pointer font-weight:6x ${focus}`}>Seven role palettes · 12 steps</summary>
              <div className="d:grid gap:3 p-t:3">
                {COLOR_ROLES.map((role) => (
                  <div key={role}>
                    <strong>{role}</strong>
                    <div className="d:grid grid-columns:[repeat(12,minmax(0,1fr))] gap:1">
                      {COLOR_STEPS.map((step) => (
                        <div key={step} className="min-w:0 text-align:center">
                          <span title={`${role}-${step}`} className="d:block h:7" style={{ backgroundColor: `var(--color-${role}-${step})` }} />
                          <span className="font-family:mono font-size:[10px]">{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </details>
          </section>
        ))}
      </div>
    </div>
  );
}
