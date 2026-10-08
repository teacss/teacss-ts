import { type ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { COLOR_ROLES, ROLE_DEFAULTS, SCALE_STEPS } from "../../../packages-presets/preset-standard/src/themes/roles";

const choices = {
  primary: ["ink", "lime", "gray", "gold", "red", "blue"],
  neutral: ["gray", "sage", "slate"],
  focused: ["gray", "blue", "lime"],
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

// Complete static swatch classes: on-demand preflight only emits role steps that a
// scanned utility uses, so the swatches cannot build `var(--color-${role}-${step})`.
const ROLE_SWATCHES: Record<(typeof COLOR_ROLES)[number], Record<(typeof SCALE_STEPS)[number], string>> = {
  primary: {
    "100": "bg-color:primary-100",
    "150": "bg-color:primary-150",
    "200": "bg-color:primary-200",
    "300": "bg-color:primary-300",
    "400": "bg-color:primary-400",
    "500": "bg-color:primary-500",
    "600": "bg-color:primary-600",
    "700": "bg-color:primary-700",
    "800": "bg-color:primary-800",
    "850": "bg-color:primary-850",
    "900": "bg-color:primary-900",
    "950": "bg-color:primary-950",
  },
  neutral: {
    "100": "bg-color:neutral-100",
    "150": "bg-color:neutral-150",
    "200": "bg-color:neutral-200",
    "300": "bg-color:neutral-300",
    "400": "bg-color:neutral-400",
    "500": "bg-color:neutral-500",
    "600": "bg-color:neutral-600",
    "700": "bg-color:neutral-700",
    "800": "bg-color:neutral-800",
    "850": "bg-color:neutral-850",
    "900": "bg-color:neutral-900",
    "950": "bg-color:neutral-950",
  },
  focused: {
    "100": "bg-color:focused-100",
    "150": "bg-color:focused-150",
    "200": "bg-color:focused-200",
    "300": "bg-color:focused-300",
    "400": "bg-color:focused-400",
    "500": "bg-color:focused-500",
    "600": "bg-color:focused-600",
    "700": "bg-color:focused-700",
    "800": "bg-color:focused-800",
    "850": "bg-color:focused-850",
    "900": "bg-color:focused-900",
    "950": "bg-color:focused-950",
  },
  success: {
    "100": "bg-color:success-100",
    "150": "bg-color:success-150",
    "200": "bg-color:success-200",
    "300": "bg-color:success-300",
    "400": "bg-color:success-400",
    "500": "bg-color:success-500",
    "600": "bg-color:success-600",
    "700": "bg-color:success-700",
    "800": "bg-color:success-800",
    "850": "bg-color:success-850",
    "900": "bg-color:success-900",
    "950": "bg-color:success-950",
  },
  warning: {
    "100": "bg-color:warning-100",
    "150": "bg-color:warning-150",
    "200": "bg-color:warning-200",
    "300": "bg-color:warning-300",
    "400": "bg-color:warning-400",
    "500": "bg-color:warning-500",
    "600": "bg-color:warning-600",
    "700": "bg-color:warning-700",
    "800": "bg-color:warning-800",
    "850": "bg-color:warning-850",
    "900": "bg-color:warning-900",
    "950": "bg-color:warning-950",
  },
  failure: {
    "100": "bg-color:failure-100",
    "150": "bg-color:failure-150",
    "200": "bg-color:failure-200",
    "300": "bg-color:failure-300",
    "400": "bg-color:failure-400",
    "500": "bg-color:failure-500",
    "600": "bg-color:failure-600",
    "700": "bg-color:failure-700",
    "800": "bg-color:failure-800",
    "850": "bg-color:failure-850",
    "900": "bg-color:failure-900",
    "950": "bg-color:failure-950",
  },
  general: {
    "100": "bg-color:general-100",
    "150": "bg-color:general-150",
    "200": "bg-color:general-200",
    "300": "bg-color:general-300",
    "400": "bg-color:general-400",
    "500": "bg-color:general-500",
    "600": "bg-color:general-600",
    "700": "bg-color:general-700",
    "800": "bg-color:general-800",
    "850": "bg-color:general-850",
    "900": "bg-color:general-900",
    "950": "bg-color:general-950",
  },
};

export const themeEntry = `@presets "standard";
${COLOR_ROLES.map((role) => `@${role} "${choices[role].join(",")}";`).join("\n")}
@teacss;`;

function ThemeFrame({ mode, selected, children, rootClassName = "", width }: { mode: "light" | "dark"; selected: typeof defaults; children: ReactNode; rootClassName?: string; width?: number }) {
  const [frame, setFrame] = useState<HTMLIFrameElement | null>(null);
  const [document, setDocument] = useState<Document | null>(null);
  useEffect(() => {
    if (!frame || !document) return;
    const styles = [...frame.ownerDocument.querySelectorAll('style, link[rel="stylesheet"]')].map((node) => node.cloneNode(true));
    document.head.append(...styles);
    let frameId = 0;
    const measure = () => {
      const height = `${document.body.scrollHeight + 2}px`;
      if (frame.style.height !== height) frame.style.height = height;
    };
    const resize = new ResizeObserver(() => {
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(measure);
    });
    resize.observe(document.body);
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frameId);
      for (const node of styles) node.parentNode?.removeChild(node);
    };
  }, [frame, document]);
  useEffect(() => {
    if (!document) return;
    document.documentElement.setAttribute("data-css-appearance", mode);
    document.documentElement.className = rootClassName;
    for (const role of COLOR_ROLES) document.documentElement.setAttribute(`data-css-${role}`, selected[role]);
  }, [document, mode, selected, rootClassName]);
  return (
    <iframe
      ref={setFrame}
      title={width ? "Responsive spacing preview" : `${mode} theme preview`}
      style={width ? { width } : undefined}
      className="w:100% min-w:0 border-width:0"
      srcDoc='<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0}</style></head><body></body></html>'
      onLoad={(event) => setDocument(event.currentTarget.contentDocument)}
    >
      {document && createPortal(children, document.body)}
    </iframe>
  );
}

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
              <option value="">{role === "focused" ? "Follow neutral" : `Default (${ROLE_DEFAULTS[role]})`}</option>
              {choices[role].map((palette) => (
                <option key={palette}>{palette}</option>
              ))}
            </select>
          </label>
        ))}
      </fieldset>
      <p className="m:0">These independent documents compare light and dark with identical component classes. The button changes only the role attributes; focus the input or action to see focused follow neutral unless you choose a separate palette.</p>
      <div className="d:grid grid-columns:[repeat(auto-fit,minmax(min(100%,24rem),1fr))] gap:4">
        {(["light", "dark"] as const).map((mode) => (
          <ThemeFrame key={mode} mode={mode} selected={selected}>
            <section aria-label={`${mode} theme preview`} className="d:grid gap:4 min-w:0 p:4 rd:3x bg-color:neutral-100 text-color:neutral-950">
              <h4 className="m:0 font-weight:6x">{mode} preview</h4>
              <p data-css-primary="red" className="m:0 text-color:primary-900">
                This descendant follows html’s primary selection; its own role attribute has no effect.
              </p>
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
                        {SCALE_STEPS.map((step) => (
                          <div key={step} className="min-w:0 text-align:center">
                            <span title={`${role}-${step}`} className={`d:block h:7 ${ROLE_SWATCHES[role][step]}`} />
                            <span className="font-family:mono font-size:[10px]">{step}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </details>
            </section>
          </ThemeFrame>
        ))}
      </div>
    </div>
  );
}

export function SpacingPreview() {
  const [width, setWidth] = useState(640);
  return (
    <div className="d:grid gap:3">
      <div className="d:flex gap:3">
        {[640, 768].map((value) => (
          <button key={value} type="button" className={action} aria-pressed={width === value} onClick={() => setWidth(value)}>
            {value}px preview
          </button>
        ))}
      </div>
      <p className="m:0">The document below uses $spacing:0.125rem@sm on html. At 768px, numeric padding and named gaps both halve; below 768px they return to their defaults. For a whole-page size change, prefer browser zoom or the root font size.</p>
      <div className="overflow-x:auto">
        <ThemeFrame mode="light" selected={defaults} rootClassName="$spacing:0.125rem@sm" width={width}>
          <div className="d:flex gap:5x p:4 bg-color:neutral-150">
            <div className="p:4 bg-color:primary-200">p:4</div>
            <div className="p:4x bg-color:primary-200">p:4x · gap:5x</div>
          </div>
        </ThemeFrame>
      </div>
    </div>
  );
}
