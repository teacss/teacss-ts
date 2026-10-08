import { specimenRow, tone } from "@teacss/storybooks";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-pagination.json";

const LINK = "pagination-link";
const PAGE = `${LINK} ${tone.text} border-color:transparent bg-color:transparent`;
const CURRENT = `${LINK} border-color:transparent bg-color:primary-200 text-color:primary-950 decoration-line:underline@aria-[current=page]`;

const rows = [
  specimenRow("pagination", [
    {
      caption: "pagination · pagination-list · pagination-item · pagination-link · pagination-ellipsis · pagination-ellipsis-label",
      node: (
        <nav aria-label="Search result pages" className="pagination">
          <ul className="pagination-list">
            <li className="pagination-item">
              <button className={PAGE} disabled type="button">
                Previous
              </button>
            </li>
            <li className="pagination-item">
              <a aria-current="page" className={CURRENT} href="#pagination-page-1">
                1
              </a>
            </li>
            <li className="pagination-item">
              <a className={PAGE} href="#pagination-page-2">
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
              <a className={PAGE} href="#pagination-page-8">
                8
              </a>
            </li>
            <li className="pagination-item">
              <a className={PAGE} href="#pagination-next" rel="next">
                Next
              </a>
            </li>
          </ul>
        </nav>
      ),
    },
  ]),
  specimenRow("compact", [
    {
      caption: "pagination-link--compact — 24px page links under a dense table",
      node: (
        <nav aria-label="Compact result pages" className="pagination">
          <ul className="pagination-list">
            <li className="pagination-item">
              <a aria-current="page" className={`${CURRENT} pagination-link--compact`} href="#pagination-compact-1">
                1
              </a>
            </li>
            <li className="pagination-item">
              <a className={`${PAGE} pagination-link--compact`} href="#pagination-compact-2">
                2
              </a>
            </li>
          </ul>
        </nav>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--pagination", rows, ["pagination-pagination-list-pagination-item-pagination-link-pagination-ellipsis-p", "compact"], learningRules, "pagination"),
});

export const Pagination = meta.story({ name: "pagination" });
