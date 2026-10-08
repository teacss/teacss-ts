import { PropertyIntro } from "@teacss/storybooks/standard/DemoCanvas";

// The data-dense color profile (docs/specs/data-dense-color-profile.md) as one
// markup: structure in neutral, signal in primary, state in the four state
// roles, every role on the Radix twelve steps plus `000` for text on solids.
// Switch the toolbar's primary between ink and lime: nothing here changes.

const PAGE = "d:grid gap:4 p:4 bg-color:neutral-150 text-color:neutral-950 rd:2x";
const PANEL = "d:grid gap:3 p:4 bg-color:neutral-100 rd:2x";
const SUNKEN = "p:3 bg-color:neutral-150 rd:1x font-family:mono font-size:1x text-color:neutral-900";
const TOOLBAR = "d:flex flex-wrap:wrap ali:center gap:2 p-y:2 p-x:3 bg-color:neutral-150 border-b-width:1 border-b-color:neutral-500";
const HEADING = "m:0 font-size:3x font-weight:6x";
const FOCUS = "outline-style:solid@focus-visible outline-width:2@focus-visible outline-offset:2 outline-color:focused-900@focus-visible";
const BUTTON = `d:inline-flex ali:center gap:1 min-h:8 p-x:3 rd:1x border-width:1 border-style:solid font-size:2x font-weight:5x cursor:pointer ${FOCUS}`;
const PRIMARY_BUTTON = `${BUTTON} bg-color:primary-800 bg-color:primary-850@hover text-color:primary-000 border-color:transparent`;
const SECONDARY_BUTTON = `${BUTTON} bg-color:neutral-100 bg-color:neutral-150@hover text-color:neutral-950 border-color:neutral-600`;
const STANDARD_BUTTON = `${BUTTON} bg-color:primary-900 bg-color:primary-950@hover text-color:neutral-100 border-color:transparent`;
const DANGER_BUTTON = `${BUTTON} bg-color:failure-900 bg-color:failure-950@hover text-color:neutral-100 border-color:transparent`;
const DISABLED_BUTTON = `${BUTTON} bg-color:neutral-200 text-color:neutral-900/60 border-color:transparent cursor:not-allowed`;
const LINK = `text-color:primary-900 decoration-line:underline@hover ${FOCUS}`;
const CELL = "p-y:2 p-x:3 text-align:start border-b-width:1 border-b-color:neutral-500";
const NUMBER = `${CELL} text-align:end font-variant-numeric:tabular-nums`;
const ROW = "bg-color:neutral-300@hover";
const SOFT = {
  success: "bg-color:success-200 text-color:success-950",
  warning: "bg-color:warning-200 text-color:warning-950",
  failure: "bg-color:failure-200 text-color:failure-950",
  general: "bg-color:general-200 text-color:general-950",
} as const;
const LABEL = "d:grid gap:1 font-size:1x text-color:neutral-900";
const INPUT = `min-h:8 p-x:2 rd:1x bg-color:neutral-100 border-width:1 border-style:solid border-color:neutral-600 border-color:neutral-700@hover text-color:neutral-950 font-size:2x text-color:neutral-800@::placeholder ${FOCUS}`;
const OVERLAY = "d:grid gap:1 p:3 bg-color:neutral-100 shadow:4x rd:2x font-size:2x";
const SOLID = {
  success: "bg-color:success-900 text-color:neutral-100",
  warning: "bg-color:warning-900 text-color:neutral-100",
  failure: "bg-color:failure-900 text-color:neutral-100",
  general: "bg-color:general-900 text-color:neutral-100",
} as const;
const BADGE = "d:inline-flex ali:center p-x:2 rd:1x font-size:1x font-weight:5x";

type State = keyof typeof SOFT;
const rows: { asset: string; city: string; area: string; yield: string; state: State; label: string; row: string; note: string }[] = [
  { asset: "Harbour Point", city: "Shenzhen", area: "18,400", yield: "5.2%", state: "success", label: "Leased", row: ROW, note: "default" },
  { asset: "North Gate Park", city: "Suzhou", area: "9,850", yield: "4.1%", state: "warning", label: "Renewal due", row: `bg-color:neutral-150 ${ROW}`, note: "striped" },
  { asset: "Riverside Tower", city: "Hangzhou", area: "26,300", yield: "6.0%", state: "general", label: "Under review", row: "bg-color:primary-200 bg-color:primary-300@hover", note: "selected" },
  { asset: "East Logistics", city: "Ningbo", area: "41,700", yield: "3.4%", state: "failure", label: "Vacant", row: `bg-color:neutral-150 ${ROW}`, note: "striped" },
];

// Charts write palette families, never roles: data colors carry no interface
// meaning. lime and the state defaults (jade amber red blue) stay out.
const CATEGORICAL = ["bg-color:indigo-900", "bg-color:teal-900", "bg-color:gold-900", "bg-color:plum-900", "bg-color:sky-900", "bg-color:crimson-900", "bg-color:grass-900", "bg-color:brown-900"];
const SEQUENTIAL = ["bg-color:indigo-300", "bg-color:indigo-500", "bg-color:indigo-700", "bg-color:indigo-800", "bg-color:indigo-900"];
const DIVERGING = ["bg-color:indigo-900", "bg-color:indigo-500", "bg-color:neutral-150", "bg-color:crimson-500", "bg-color:crimson-900"];
const SWATCH = "h:6 rd:1x";

function Scale({ label, swatches }: { label: string; swatches: string[] }) {
  return (
    <div className="d:grid gap:1">
      <span className="font-size:1x text-color:neutral-900">{label}</span>
      <div className="d:flex gap:1" role="img" aria-label={`${label} scale with ${swatches.length} steps`}>
        {swatches.map((swatch) => (
          <span key={swatch} className={`${SWATCH} flex:1 ${swatch}`} />
        ))}
      </div>
    </div>
  );
}

export function DensityPage() {
  return (
    <section className="d:grid gap:5 w:100% min-w:0">
      <PropertyIntro
        title="density"
        intro={
          <>
            Data-dense screens read signals only when color is scarce. Structure uses <code>neutral</code>, the signal uses <code>primary</code>, and states use the four state roles. Every role follows the same twelve steps, plus <code>000</code> for text on <code>800</code>/<code>850</code> solids. Each use writes one
            step for both appearances; switch the primary palette between <code>ink</code> and <code>lime</code> in the toolbar and the markup stays the same. Contrast follows the{" "}
            <a href="https://www.w3.org/TR/WCAG22/#contrast-minimum" target="_blank" rel="noreferrer">
              W3C WCAG 2.2 contrast criteria
            </a>
            .
          </>
        }
      />

      <div className={PAGE} data-density-layer="page">
        <div className={TOOLBAR} data-density-layer="toolbar">
          <strong className="font-size:2x font-weight:6x">Portfolio</strong>
          <span className="flex:1" />
          <button type="button" className={SECONDARY_BUTTON}>
            Export
          </button>
          <button type="button" className={PRIMARY_BUTTON}>
            Add asset
          </button>
        </div>

        <div className={PANEL} data-density-layer="panel">
          <h3 className={HEADING}>Assets</h3>
          <form className="d:flex flex-wrap:wrap ali:end gap:3" aria-label="Filter assets" onSubmit={(event) => event.preventDefault()}>
            <label className={LABEL}>
              City
              <input className={INPUT} type="search" name="city" placeholder="Any city" />
            </label>
            <label className={LABEL}>
              Minimum yield
              <input className={INPUT} type="text" inputMode="decimal" name="yield" placeholder="0.0%" />
            </label>
            <button type="submit" className={SECONDARY_BUTTON}>
              Apply
            </button>
          </form>
          <div className="overflow-x:auto">
            <table className="w:100% border-collapse:collapse font-size:2x">
              <thead>
                <tr className="bg-color:neutral-150 text-color:neutral-900">
                  <th scope="col" className={`${CELL} font-weight:5x`}>
                    Asset
                  </th>
                  <th scope="col" className={`${CELL} font-weight:5x`}>
                    City
                  </th>
                  <th scope="col" className={`${NUMBER} font-weight:5x`}>
                    Area m²
                  </th>
                  <th scope="col" className={`${NUMBER} font-weight:5x`}>
                    Yield
                  </th>
                  <th scope="col" className={`${CELL} font-weight:5x`}>
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.asset} className={row.row} data-density-row={row.note} aria-selected={row.note === "selected" ? true : undefined}>
                    <td className={CELL}>
                      <a className={LINK} href="#density-assets">
                        {row.asset}
                      </a>
                    </td>
                    <td className={`${CELL} text-color:neutral-900`}>{row.city}</td>
                    <td className={NUMBER}>{row.area}</td>
                    <td className={NUMBER}>{row.yield}</td>
                    <td className={CELL}>
                      <span className={`${BADGE} ${SOFT[row.state]}`}>{row.label}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="m:0 font-size:1x text-color:neutral-800">Rows: default, striped, selected (primary 200). Hover is structure (neutral 300); a hovered selected row deepens to primary 300. The keyboard-current row takes the focus ring, like any control.</p>
          <div className={OVERLAY} data-density-layer="overlay" role="note" aria-label="Overlay layer example">
            <strong className="font-weight:6x">Riverside Tower</strong>
            <span className="text-color:neutral-900">Overlays stay on neutral-100 and rise with a shadow, without a colored border.</span>
          </div>
        </div>

        <div className="d:grid gap:4 grid-columns:[repeat(auto-fit,minmax(240px,1fr))]">
          <div className={PANEL} data-density-layer="panel">
            <h3 className={HEADING}>Actions</h3>
            <div className="d:flex flex-wrap:wrap gap:2">
              <button type="button" className={STANDARD_BUTTON}>
                Approve
              </button>
              <button type="button" className={SECONDARY_BUTTON}>
                Cancel
              </button>
              <button type="button" className={DANGER_BUTTON}>
                Delete
              </button>
              <button type="button" className={DISABLED_BUTTON} disabled>
                Disabled
              </button>
            </div>
            <p className="m:0 font-size:1x text-color:neutral-800">The brand face, 800 with 000 text, is the toolbar button and appears once per view. Approve and Delete are standard faces: 900 with neutral-100, 4.5:1 for every palette, 950 on hover.</p>
          </div>

          <div className={PANEL} data-density-layer="panel">
            <h3 className={HEADING}>States</h3>
            <div className="d:flex flex-wrap:wrap gap:2">
              {(Object.keys(SOFT) as State[]).map((state) => (
                <span key={state} className={`${BADGE} ${SOFT[state]}`}>
                  {state}
                </span>
              ))}
            </div>
            <div className="d:flex flex-wrap:wrap gap:2">
              {(Object.keys(SOLID) as State[]).map((state) => (
                <span key={state} className={`${BADGE} ${SOLID[state]}`}>
                  {state}
                </span>
              ))}
            </div>
            <p className="m:0 font-size:1x text-color:neutral-800">Soft badges: 200 with 950 text. Strong badges: 900 with neutral-100.</p>
          </div>

          <div className={PANEL} data-density-layer="panel">
            <h3 className={HEADING}>Text</h3>
            <p className="m:0 text-color:neutral-950">Primary text, neutral-950</p>
            <p className="m:0 text-color:neutral-900">Secondary text, neutral-900</p>
            <p className="m:0 text-color:neutral-800">Tertiary text and icons, neutral-800</p>
            <p className="m:0 text-color:neutral-900/60">Disabled text, neutral-900/60</p>
            <pre className={SUNKEN} data-density-layer="sunken">
              sunken: neutral-150
            </pre>
          </div>
        </div>

        <div className={PANEL} data-chart="" data-density-layer="panel">
          <h3 className={HEADING}>Chart colors</h3>
          <p className="m:0 font-size:1x text-color:neutral-900">Charts write palette families directly, not roles, so a series never reads as a signal or a state.</p>
          <Scale label="Categorical" swatches={CATEGORICAL} />
          <Scale label="Sequential" swatches={SEQUENTIAL} />
          <Scale label="Diverging" swatches={DIVERGING} />
        </div>
      </div>
    </section>
  );
}
