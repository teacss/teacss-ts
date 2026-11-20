import { specimenRow, tone } from "@teacss/storybooks";
import { SearchIcon } from "lucide-react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import usage from "./field.usage.json";

const ERROR = "text-color:failure-900";
const START_ADDON = "input-affix input-affix--block-start@!sm input-affix--inline-start@sm";
const END_ADDON = "input-affix input-affix--block-end@!sm input-affix--inline-end@sm";
const rows = [
  specimenRow("four-edge input shell", [
    {
      caption: "input-shell · input-shell--grid — logical-edge addons stack above and below the input on narrow screens",
      node: (
        <div className={`input-shell input-shell--grid ${tone.input} w:[20rem] max-w:100%`}>
          <span className={`${START_ADDON} ${tone.muted}`}>https://</span>
          <input aria-label="Site address" defaultValue="teasim" className="bg-color:transparent" />
          <span className={`${END_ADDON} ${tone.muted}`}>.com</span>
        </div>
      ),
    },
    {
      caption: "input-affix--block-start · input-affix--block-end — a textarea grows between full-width addon rows",
      node: (
        <div className={`input-shell input-shell--grid ${tone.input} w:[20rem] max-w:100%`}>
          <span className={`input-affix input-affix--block-start white-space:normal overflow-wrap:anywhere ${tone.muted}`}>Release notes</span>
          <textarea aria-label="Release message" className="bg-color:transparent resize:vertical" rows={4} defaultValue="A native textarea keeps its own focus, editing and resize behavior." />
          <span className={`input-affix input-affix--block-end white-space:normal overflow-wrap:anywhere ${tone.muted}`}>Markdown supported</span>
        </div>
      ),
    },
    {
      caption: "input-shell--grid · dir=rtl — inline-start and inline-end follow the field direction",
      node: (
        <div className={`input-shell input-shell--grid ${tone.input} w:[20rem] max-w:100%`} dir="rtl">
          <span className={`${START_ADDON} ${tone.muted}`} lang="ar">
            ابدأ
          </span>
          <input aria-label="حقل النص" lang="ar" defaultValue="النص" className="bg-color:transparent" />
          <span className={`${END_ADDON} ${tone.muted}`} lang="ar">
            نهاية
          </span>
        </div>
      ),
    },
  ]),
  specimenRow("composition", [
    {
      captionKind: "code",
      caption: "field · field-label · input · field-hint",
      node: (
        <div className="field w:[20rem] max-w:100%">
          <label className={`field-label ${tone.text}`} htmlFor="field-email">
            Email
          </label>
          <input aria-describedby="field-email-hint" autoComplete="email" className={`input ${tone.input}`} id="field-email" name="email" placeholder="you@example.com" spellCheck={false} type="email" />
          <p className={`field-hint ${tone.muted}`} id="field-email-hint">
            We only use this to send receipts.
          </p>
        </div>
      ),
    },
  ]),
  specimenRow("required", [
    {
      caption: "required — a visible Required after the label; the native required attribute carries the state",
      node: (
        <div className="field w:[20rem] max-w:100%">
          <label className={`field-label ${tone.text}`} htmlFor="field-required-name">
            Legal name{" "}
            <span aria-hidden="true" className={`font-weight:4x ${tone.muted}`}>
              Required
            </span>
          </label>
          <input autoComplete="organization" className={`input ${tone.input}`} id="field-required-name" name="legalName" required />
        </div>
      ),
    },
  ]),
  specimenRow("textarea", [
    {
      caption: "textarea — multiline field with vertical resize",
      node: (
        <div className="field w:[20rem] max-w:100%">
          <label className={`field-label ${tone.text}`} htmlFor="field-notes">
            Notes
          </label>
          <textarea className={`textarea ${tone.input}`} id="field-notes" placeholder="Gate code 4412. Leave parcels at reception." rows={4} />
        </div>
      ),
    },
    {
      caption: "textarea field-sizing:content — content-sized multiline field",
      node: (
        <div className="field w:[20rem] max-w:100%">
          <label className={`field-label ${tone.text}`} htmlFor="field-grow">
            Description
          </label>
          <textarea className={`textarea field-sizing:content ${tone.input}`} defaultValue={"Type more lines and the box follows.\nIt starts at the min-height\nand grows from there."} id="field-grow" />
        </div>
      ),
    },
  ]),
  specimenRow("state", [
    {
      caption: "disabled — unavailable field state",
      node: (
        <div className="field w:[20rem] max-w:100%">
          <label className={`field-label ${tone.text}`} htmlFor="field-locked">
            Workspace
          </label>
          <input aria-describedby="field-locked-hint" className={`input ${tone.input}`} disabled id="field-locked" defaultValue="acme-inc" />
          <p className={`field-hint ${tone.muted}`} id="field-locked-hint">
            A workspace keeps its name after it is created.
          </p>
        </div>
      ),
    },
    {
      caption: "invalid — described error with consumer-provided tone",
      node: (
        <div className="field w:[20rem] max-w:100%">
          <label className={`field-label ${tone.text}`} htmlFor="field-bad">
            Email
          </label>
          <input aria-describedby="field-bad-error" aria-invalid="true" autoComplete="email" className={`input ${tone.input} border-color:failure-900`} defaultValue="not-an-email" id="field-bad" name="email" spellCheck={false} type="email" />
          <p className={`field-hint ${ERROR}`} id="field-bad-error">
            Enter an email address like name@example.com.
          </p>
        </div>
      ),
    },
  ]),
  specimenRow("field-group", [
    {
      caption: "field-group \u00b7 field-legend \u2014 a real <fieldset> holding several fields",
      node: (
        <fieldset className="field-group w:[20rem] max-w:100%">
          <legend className={`field-legend ${tone.text}`}>Notifications</legend>
          <label className={`field-row ${tone.text}`}>
            <input defaultChecked type="checkbox" />
            Email me about releases
          </label>
          <label className={`field-row ${tone.text}`}>
            <input type="checkbox" />
            Email me about security advisories, which can run to two lines
          </label>
        </fieldset>
      ),
    },
  ]),
  specimenRow("field-group--inline", [
    {
      caption: "field-group--inline — label-left entry form: labels size the first column and align to the 32px control, hints and errors stay under their control; RTL mirrors the columns",
      node: (
        <fieldset className="field-group field-group--inline w:[28rem] max-w:100%">
          <legend className={`field-legend ${tone.text}`}>Lease</legend>
          <div className="field">
            <label className={`field-label ${tone.text}`} htmlFor="inline-tenant">
              Tenant
            </label>
            <input className={`input ${tone.input}`} defaultValue="Harbour Point Co." id="inline-tenant" />
            <p className={`field-hint ${tone.muted}`}>Legal name on the contract</p>
          </div>
          <div className="field">
            <label className={`field-label ${tone.text}`} htmlFor="inline-rent">
              Monthly rent
            </label>
            <div className={`input-shell input-shell--grid ${tone.input}`}>
              <input aria-describedby="inline-rent-unit" className="table-numeric" defaultValue="48,000" id="inline-rent" inputMode="decimal" />
              <span className={`input-affix input-affix--inline-end ${tone.muted}`} id="inline-rent-unit">
                USD
              </span>
            </div>
          </div>
          <label className={`field-row ${tone.text}`}>
            <input defaultChecked type="checkbox" />
            Auto-renew
          </label>
        </fieldset>
      ),
    },
  ]),
  specimenRow("field-error", [
    {
      caption: "field-error — reads preceding controls in its own field; hidden messages reserve space",
      node: (
        <div className="stack-column gap:2 w:[20rem] max-w:100%">
          <div className="field">
            <label className={`field-label ${tone.text}`} htmlFor="field-ok">
              Email
            </label>
            <input autoComplete="email" className={`input ${tone.input}`} defaultValue="you@example.com" id="field-ok" name="email" spellCheck={false} type="email" />
            <p className={`field-error ${ERROR}`}>Enter an email address like name@example.com.</p>
            <p className={`field-hint ${tone.muted}`}>This hint never moves.</p>
          </div>
          <div className="field">
            <label className={`field-label ${tone.text}`} htmlFor="field-invalid">
              Email
            </label>
            <input aria-describedby="field-invalid-error field-invalid-hint" aria-invalid="true" autoComplete="email" className={`input ${tone.input} border-color:failure-900`} defaultValue="not-an-email" id="field-invalid" name="email" spellCheck={false} type="email" />
            <p className={`field-error ${ERROR}`} id="field-invalid-error">
              Enter an email address like name@example.com.
            </p>
            <p className={`field-hint ${tone.muted}`} id="field-invalid-hint">
              This hint never moves.
            </p>
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("nested field errors", [
    {
      caption: "vis:visible shows the owner error above its control. The project field keeps its own message hidden.",
      node: (
        <div className="field w:[20rem] max-w:100%">
          <label className={`field-label ${tone.text}`} htmlFor="field-project">
            Project
          </label>
          <input id="field-project" className={`input ${tone.input}`} defaultValue="Website" aria-describedby="field-project-error" />
          <div className="field">
            <label className={`field-label ${tone.text}`} htmlFor="field-owner">
              Owner
            </label>
            <p id="field-owner-error" className={`field-error vis:visible ${ERROR}`}>
              Choose an existing owner.
            </p>
            <input id="field-owner" className={`input ${tone.input}`} aria-invalid="true" aria-describedby="field-owner-error" defaultValue="Unknown owner" />
          </div>
          <p id="field-project-error" className={`field-error ${ERROR}`}>
            Enter a project name.
          </p>
        </div>
      ),
    },
  ]),
  specimenRow("input-shell", [
    {
      caption: "input-shell \u2014 a label wrapping an icon and a bare input; the shell owns the box",
      node: (
        <label className={`input-shell ${tone.input} w:[20rem] max-w:100%`}>
          <SearchIcon className="w:4 h:4 flex-shrink:0 opacity:64" />
          <input aria-label="Search the docs" placeholder="Search the docs" type="search" />
        </label>
      ),
    },
    {
      caption: "input-affix · input-shell--grid — URL addons move to block edges on narrow screens, preserving room to edit",
      node: (
        <label className={`input-shell input-shell--grid ${tone.input} w:[20rem] max-w:100%`}>
          <span className={`${START_ADDON} ${tone.muted}`}>https://</span>
          <input aria-label="URL slug" defaultValue="teasim" />
          <span className={`${END_ADDON} ${tone.muted}`}>.com</span>
        </label>
      ),
    },
    {
      caption: "disabled \u2014 the shell dims and shows not-allowed when it holds a disabled input",
      node: (
        <label className={`input-shell ${tone.input} w:[20rem] max-w:100%`}>
          <SearchIcon className="w:4 h:4 flex-shrink:0 opacity:64" />
          <input aria-label="Locked search" defaultValue="Locked" disabled />
        </label>
      ),
    },
    {
      caption: "textarea \u2014 the same nested-control reset and disabled shell state apply to multiline input",
      node: (
        <label className={`input-shell ${tone.input} w:[20rem] max-w:100% h:auto h:auto@sm min-h:20 p-y:1.5`}>
          <textarea aria-label="Locked notes" defaultValue="This textarea inherits the shell geometry." disabled rows={3} />
        </label>
      ),
    },
  ]),
  specimenRow("floating-label", [
    {
      caption: "floating-label \u2014 label rises on focus or entered content",
      node: (
        <div className="stack-column gap:2 w:[20rem] max-w:100%">
          <label className="floating-label">
            <span className={`field-label ${tone.text} bg-color:neutral-100`}>Workspace</span>
            <input className={`input ${tone.input}`} placeholder="acme-inc" />
          </label>
          <label className="floating-label">
            <span className={`field-label ${tone.text} bg-color:neutral-100`}>Already filled</span>
            <input className={`input ${tone.input}`} defaultValue="TeaCSS" placeholder="acme-inc" />
          </label>
        </div>
      ),
    },
  ]),
  specimenRow("textarea--autosize", [
    {
      caption: "textarea--autosize \u2014 content-sized with a viewport cap; manual resize fallback",
      node: (
        <div className="field w:[20rem] max-w:100%">
          <label className={`field-label ${tone.text}`} htmlFor="field-auto">
            Release notes
          </label>
          <textarea className={`textarea textarea--autosize ${tone.input}`} defaultValue={"It grows as you type.\nAdd a line and the box follows."} id="field-auto" />
        </div>
      ),
    },
  ]),
  specimenRow("row of fields", [
    {
      captionKind: "text",
      caption: "wrapped row — fields keep min-inline-size:0 so they shrink instead of overflowing",
      node: (
        <div className="stack-row flex-wrap:wrap gap:2 min-inline-size:0 w:[26rem] max-w:100%">
          <div className="field flex:1">
            <label className={`field-label ${tone.text}`} htmlFor="field-first">
              First name
            </label>
            <input autoComplete="given-name" className={`input ${tone.input}`} id="field-first" name="givenName" />
          </div>
          <div className="field flex:1">
            <label className={`field-label ${tone.text}`} htmlFor="field-last">
              Last name
            </label>
            <input autoComplete="family-name" className={`input ${tone.input}`} id="field-last" name="familyName" />
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("compact", [
    {
      caption: "compact — 24px fields for filter rows and table cells; the shell's affix follows the same padding",
      node: (
        <div className="compact d:grid gap:2 w:[16rem] max-w:100%">
          <div className="field">
            <label className={`field-label ${tone.text}`} htmlFor="field-compact-city">
              City
            </label>
            <input className={`input compact ${tone.input}`} id="field-compact-city" placeholder="Berlin" />
          </div>
          <div className="field">
            <label className={`field-label ${tone.text}`} htmlFor="field-compact-area">
              Minimum area
            </label>
            <div className={`input-shell compact ${tone.input}`}>
              <input aria-describedby="field-compact-area-unit" id="field-compact-area" inputMode="decimal" placeholder="50" />
              <span className={tone.muted} id="field-compact-area-unit">
                m²
              </span>
            </div>
          </div>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory(
    "official-components--field",
    rows,
    [
      "input-shell-input-shell-grid",
      "input-affix-block-start-input-affix-block-end",
      "input-shell-grid-dir-rtl",
      "field-field-label-input-field-hint",
      "required",
      "textarea",
      "textarea-field-sizing-content",
      "disabled",
      "invalid",
      "field-group-field-legend",
      "field-group-inline",
      "field-error",
      "field-error-2",
      "input-shell",
      "input-affix-input-shell-grid",
      "disabled-2",
      "textarea-2",
      "floating-label",
      "textarea-autosize",
      "wrapped-row",
      "compact",
    ],
    usage,
    "field",
  ),
});

export const Field = meta.story({ name: "field" });
