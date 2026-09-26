import { DemoCanvas } from "@teacss/storybooks/standard/DemoCanvas";
import { useState } from "react";
import { COLOR_ROLES, COLOR_STEPS, ROLE_DEFAULTS } from "../../../packages-presets/preset-standard/src/themes/roles";

const entry = `@presets "standard";
@primary "gray,gold,red,blue";
@neutral "sage,slate";
@focused "gray,blue";
@success "jade,green";
@warning "amber,yellow";
@failure "red,ruby";
@general "blue,cyan";
@teacss;`;

export function RoleColorsReference() {
  const [primary, setPrimary] = useState("");
  const [neutral, setNeutral] = useState("");
  const [focused, setFocused] = useState("");
  return (
    <DemoCanvas
      title="role-colors"
      intro="Primary creates emphasis. Neutral builds the interface. Semantic colors communicate state. Primary defaults to gray, neutral to sage, and focused follows neutral. All roles have the same twelve steps as the physical palettes."
      examplesNote="Change attributes at runtime without changing classes or rebuilding CSS; every selectable series must be declared in the entry."
    >
      <pre className="m:0 p:4 font-family:mono font-size:2x white-space:pre-wrap">
        <code>{entry}</code>
      </pre>
      <div className="d:flex flex-wrap:wrap gap:4">
        <label>
          Primary{" "}
          <select value={primary} onChange={(event) => setPrimary(event.target.value)}>
            <option value="">Default gray</option>
            <option>gray</option>
            <option>gold</option>
            <option>red</option>
            <option>blue</option>
          </select>
        </label>
        <label>
          Neutral{" "}
          <select value={neutral} onChange={(event) => setNeutral(event.target.value)}>
            <option value="">Default sage</option>
            <option>sage</option>
            <option>slate</option>
          </select>
        </label>
        <label>
          Focused{" "}
          <select value={focused} onChange={(event) => setFocused(event.target.value)}>
            <option value="">Follow neutral</option>
            <option>gray</option>
            <option>blue</option>
          </select>
        </label>
      </div>
      <div className="d:grid grid-columns:[repeat(auto-fit,minmax(min(100%,22rem),1fr))] gap:4">
        {(["light", "dark"] as const).map((mode) => (
          <section key={mode} data-css-mode={mode} data-css-primary={primary} data-css-neutral={neutral} data-css-focused={focused} className="p:4 bg-color:neutral-100 text-color:neutral-950">
            <h3>
              {mode} · primary {primary || "gray"} / neutral {neutral || "sage"}
            </h3>
            <button type="button" className="p:3 bg-color:primary-900 text-color:primary-100 bg-color:primary-950@hover outline-style:solid@focus-visible outline-width:2@focus-visible outline-offset:2 outline-color:focused-900@focus-visible">
              Primary action
            </button>
            {COLOR_ROLES.map((role) => (
              <div key={role} className="m-t:4">
                <strong>
                  {role} · default {ROLE_DEFAULTS[role]}
                </strong>
                <div className="d:flex">
                  {COLOR_STEPS.map((step) => (
                    <span key={step} title={`${role}-${step}`} className="d:block flex:1 h:8" style={{ backgroundColor: `var(--color-${role}-${step})` }} />
                  ))}
                </div>
              </div>
            ))}
          </section>
        ))}
      </div>
      <p>A mode marker or any role attribute starts a region. Each missing choice comes directly from root HTML, skipping intermediate regions. Empty, unknown or undeclared role values select the configured default. Ordinary descendants inherit their region.</p>
      <p>Lists do not change defaults. Only consumed steps and their selectable sources are emitted with on-demand preflight. Disabling preflight leaves variables to application CSS.</p>
      <a className="text-color:primary-900 decoration-line:underline" href="/?path=/story/official-commons--design">
        Official semantic tokens and paired uses
      </a>
      <p>
        <a href="https://www.w3.org/TR/css-variables-1/" target="_blank" rel="noreferrer">
          W3C CSS custom properties
        </a>
      </p>
    </DemoCanvas>
  );
}
