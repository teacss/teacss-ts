import { specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import preview from "#.storybook/preview";

const LINK = `pagination-link ${tone.text} border-color:transparent bg-color:transparent`;
const CURRENT = `${tone.input} shadow:$shadow-sm decoration-line:underline@forced-colors`;

const rows = [
  specimenRow("pagination", [
    {
      caption: "pagination · pagination-list · pagination-item · pagination-link · pagination-ellipsis · pagination-ellipsis-label",
      node: (
        <nav aria-label="Search result pages" className="pagination">
          <ul className="pagination-list">
            <li className="pagination-item">
              <button className={LINK} disabled type="button">
                Previous
              </button>
            </li>
            <li className="pagination-item">
              <a aria-current="page" className={`${LINK} ${CURRENT}`} href="#pagination-page-1">
                1
              </a>
            </li>
            <li className="pagination-item">
              <a className={LINK} href="#pagination-page-2">
                2
              </a>
            </li>
            <li className="pagination-item">
              <span className={`pagination-ellipsis ${tone.muted}`}>
                <span aria-hidden="true">…</span>
                <span className="pagination-ellipsis-label">More pages</span>
              </span>
            </li>
            <li className="pagination-item">
              <a className={LINK} href="#pagination-page-8">
                8
              </a>
            </li>
            <li className="pagination-item">
              <a className={LINK} href="#pagination-next" rel="next">
                Next
              </a>
            </li>
          </ul>
        </nav>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "shortcuts/components",
  component: VariantGrid,
  args: { rows },
});

export const Pagination = meta.story({ name: "pagination" });
