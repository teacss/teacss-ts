import { specimenRow, tone } from "@teacss/storybooks";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import usage from "./table.usage.json";

const FRAME = "border-width:1 border-color:neutral-500 rd:4x bg-color:neutral-100 text-color:neutral-950";
const SEPARATOR = "border-color:neutral-500";
const PINNED = "bg-color:neutral-100";

const ROWS = [
  { name: "Ada Lovelace", plan: "Team", seats: 12, status: "Active" },
  { name: "Grace Hopper", plan: "Enterprise", seats: 240, status: "Active" },
  { name: "Alan Turing", plan: "Starter", seats: 1, status: "Invited" },
  { name: "Katherine Johnson", plan: "Team", seats: 8, status: "Active" },
  { name: "Barbara Liskov", plan: "Enterprise", seats: 96, status: "Paused" },
  { name: "Edsger Dijkstra", plan: "Starter", seats: 2, status: "Invited" },
];

const rows = [
  specimenRow("composition", [
    {
      caption: "table-scroll · table · table-row · table-body · table-footer · table-caption · table-numeric — A labelled, keyboard-scrollable data table",
      node: (
        // biome-ignore lint/a11y/noNoninteractiveTabindex: The overflow container must be keyboard-scrollable.
        <section aria-label="Scrollable workspace members table" className={`table-scroll ${FRAME} w:[30rem] max-w:100%`} tabIndex={0}>
          <table className="table">
            <caption className={`table-caption ${tone.muted}`}>Workspace members</caption>
            <thead>
              <tr className="table-row">
                <th className={SEPARATOR} scope="col">
                  Name
                </th>
                <th className={SEPARATOR} scope="col">
                  Plan
                </th>
                <th className={`table-numeric ${SEPARATOR}`} scope="col">
                  Seats
                </th>
              </tr>
            </thead>
            <tbody className="table-body">
              {ROWS.slice(0, 3).map((row) => (
                <tr className="table-row" key={row.name}>
                  <td className={SEPARATOR}>{row.name}</td>
                  <td className={SEPARATOR}>{row.plan}</td>
                  <td className={`table-numeric ${SEPARATOR}`}>{row.seats}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="table-footer">
              <tr className="table-row">
                <th className={SEPARATOR} colSpan={2} scope="row">
                  Total
                </th>
                <td className={`table-numeric ${SEPARATOR}`}>253</td>
              </tr>
            </tfoot>
          </table>
        </section>
      ),
    },
  ]),
  specimenRow("compact · table-sort", [
    {
      caption: "compact — rows stay 32px and the controls inside become 24px, leaving 4px above and below; put it on the table or on one cell. table-sort is the button inside a sortable header; it takes table-sort--ascending@in-aria-[sort=ascending] and table-sort--descending@in-aria-[sort=descending] from the header",
      node: (
        // biome-ignore lint/a11y/noNoninteractiveTabindex: The overflow container must be keyboard-scrollable.
        <section aria-label="Workspace seats by member" className={`table-scroll ${FRAME} w:[30rem] max-w:100%`} tabIndex={0}>
          <table className="table compact">
            <thead>
              <tr className="table-row">
                <th aria-sort="ascending" className={SEPARATOR} scope="col">
                  <button className="table-sort table-sort--ascending@in-aria-[sort=ascending] table-sort--descending@in-aria-[sort=descending]" type="button">
                    Name
                  </button>
                </th>
                <th className={SEPARATOR} scope="col">
                  <button className="table-sort table-sort--ascending@in-aria-[sort=ascending] table-sort--descending@in-aria-[sort=descending]" type="button">
                    Plan
                  </button>
                </th>
                <th className={`table-numeric ${SEPARATOR}`} scope="col">
                  Seats
                </th>
                <th className={SEPARATOR} scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="table-body">
              {ROWS.slice(0, 3).map((row) => (
                <tr className="table-row" key={row.name}>
                  <td className={SEPARATOR}>{row.name}</td>
                  <td className={SEPARATOR}>{row.plan}</td>
                  <td className={`table-numeric ${SEPARATOR}`}>{row.seats}</td>
                  <td className={SEPARATOR}>
                    <button aria-label={`Edit ${row.name}`} className="btn btn--minimal" type="button">
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ),
    },
  ]),
  specimenRow("table--pin-rows", [
    {
      caption: "table--pin-rows keeps the header and footer visible. table-cell--pinned keeps each member’s name visible when scrolling across columns.",
      node: (
        // biome-ignore lint/a11y/noNoninteractiveTabindex: The overflow container must be keyboard-scrollable.
        <section aria-label="Scrollable pinned rows table" className={`table-scroll ${FRAME} w:[24rem] max-w:100% max-h:[13rem]`} tabIndex={0}>
          <table className="table table--pin-rows min-inline-size:[32rem]">
            <caption className="sr-only">Workspace members with pinned rows</caption>
            <thead>
              <tr className="table-row">
                <th className={`table-cell--pinned ${PINNED} ${SEPARATOR}`} scope="col">
                  Name
                </th>
                <th className={`${PINNED} ${SEPARATOR}`} scope="col">
                  Plan
                </th>
                <th className={`${PINNED} ${SEPARATOR}`} scope="col">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="table-body">
              {ROWS.map((row) => (
                <tr className="table-row" key={row.name}>
                  <th className={`table-cell--pinned ${PINNED} ${SEPARATOR}`} scope="row">
                    {row.name}
                  </th>
                  <td className={SEPARATOR}>{row.plan}</td>
                  <td className={SEPARATOR}>{row.status}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="table-footer">
              <tr className="table-row">
                <th className={`${PINNED} ${SEPARATOR}`} colSpan={2} scope="row">
                  {ROWS.length} members
                </th>
                <td className={`${PINNED} ${SEPARATOR}`}>{ROWS.filter((row) => row.status === "Active").length} active</td>
              </tr>
            </tfoot>
          </table>
        </section>
      ),
    },
  ]),
  specimenRow("table--pin-cols", [
    {
      caption: "table--pin-cols — Keeps row headers visible during horizontal scrolling",
      node: (
        // biome-ignore lint/a11y/noNoninteractiveTabindex: The overflow container must be keyboard-scrollable.
        <section aria-label="Scrollable pinned columns table" className={`table-scroll ${FRAME} w:[22rem] max-w:100%`} tabIndex={0}>
          <table className="table table--pin-cols">
            <caption className="sr-only">Workspace members with pinned columns</caption>
            <thead>
              <tr className="table-row">
                <th className={`${PINNED} ${SEPARATOR}`} scope="col">
                  Name
                </th>
                <th className={SEPARATOR} scope="col">
                  Plan
                </th>
                <th className={`table-numeric ${SEPARATOR}`} scope="col">
                  Seats
                </th>
                <th className={SEPARATOR} scope="col">
                  Status
                </th>
                <th className={SEPARATOR} scope="col">
                  Renews
                </th>
                <th className={SEPARATOR} scope="col">
                  Owner
                </th>
              </tr>
            </thead>
            <tbody className="table-body">
              {ROWS.slice(0, 4).map((row) => (
                <tr className="table-row" key={row.name}>
                  <th className={`${PINNED} ${SEPARATOR}`} scope="row">
                    {row.name}
                  </th>
                  <td className={SEPARATOR}>{row.plan}</td>
                  <td className={`table-numeric ${SEPARATOR}`}>{row.seats}</td>
                  <td className={SEPARATOR}>{row.status}</td>
                  <td className={SEPARATOR}>1 Jan 2027</td>
                  <td className={SEPARATOR}>billing@example.com</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ),
    },
  ]),
  specimenRow("treegrid", [
    {
      caption: "treegrid-label · treegrid-toggle — rows indent by aria-level and the toggle turns its chevron with aria-expanded",
      node: (
        // biome-ignore lint/a11y/noNoninteractiveTabindex: The overflow container must be keyboard-scrollable.
        <section aria-label="Scrollable budget lines" className="table-scroll w:[28rem] max-w:100%" tabIndex={0}>
          {/* biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: a treegrid is the ARIA pattern for a table whose rows expand. */}
          <table aria-label="Budget lines" className="table table--pin-cols" role="treegrid">
            <thead>
              <tr className="table-row bg-color:neutral-150">
                <th scope="col">Line</th>
                <th className="table-numeric" scope="col">
                  Amount (USD)
                </th>
              </tr>
            </thead>
            <tbody className="table-body">
              <tr
                aria-expanded="true"
                aria-level={1}
                aria-posinset={1}
                aria-selected="false"
                aria-setsize={1}
                className="table-row bg-color:neutral-100 bg-color:neutral-300@hover@hover-hover table-row--selected@aria-selected bg-color:primary-200@aria-selected bg-color:primary-300@aria-selected@hover@hover-hover"
                tabIndex={0}
              >
                <th scope="row">
                  <span className="treegrid-label">
                    <button aria-label="Collapse Operations" className="treegrid-toggle" type="button">
                      <svg aria-hidden="true" className="tree-chevron" viewBox="0 0 16 16">
                        <path d="M6 4l4 4-4 4" fill="none" stroke="currentColor" />
                      </svg>
                    </button>
                    Operations
                  </span>
                </th>
                <td className="table-numeric">17,400.00</td>
              </tr>
              <tr aria-level={2} aria-posinset={1} aria-selected="true" aria-setsize={2} className="table-row bg-color:neutral-100 bg-color:neutral-300@hover@hover-hover table-row--selected@aria-selected bg-color:primary-200@aria-selected bg-color:primary-300@aria-selected@hover@hover-hover">
                <th scope="row">
                  <span className="treegrid-label">
                    <span className="tree-spacer" />
                    Travel
                  </span>
                </th>
                <td className="table-numeric">5,000.00</td>
              </tr>
              <tr aria-level={2} aria-posinset={2} aria-selected="false" aria-setsize={2} className="table-row bg-color:neutral-100 bg-color:neutral-300@hover@hover-hover table-row--selected@aria-selected bg-color:primary-200@aria-selected bg-color:primary-300@aria-selected@hover@hover-hover">
                <th scope="row">
                  <span className="treegrid-label">
                    <span className="tree-spacer" />
                    Lodging
                  </span>
                </th>
                <td className="table-numeric">12,400.00</td>
              </tr>
            </tbody>
          </table>
        </section>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--table", rows, ["table-scroll-table-table-row-table-body-table-footer-table-caption-table-numeric", "compact-table-sort", "table-pin-rows", "table-pin-cols", "treegrid-label-treegrid-toggle"], usage, "table"),
});

export const Table = meta.story({ name: "table" });
