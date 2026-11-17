import { specimenRow } from "@teacss/storybooks";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-link.json";

const rows = [
  specimenRow("link", [
    {
      caption: "link — primary text, an underline, a darker hover and the solid keyboard ring",
      node: (
        <p className="prose-2x m:0 text-color:neutral-950">
          Read the{" "}
          <a className="link" href="#history">
            review history
          </a>{" "}
          before you approve.
        </p>
      ),
    },
    {
      caption: "in a table cell — the same link inside a row header table",
      node: (
        <div className="table-scroll w:[20rem] max-w:100%">
          <table className="table">
            <tbody className="table-body">
              <tr className="table-row">
                <th scope="row">Invoice</th>
                <td>
                  <a className="link" href="#inv-1042">
                    INV-1042
                  </a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--link", rows, ["link", "in-a-table-cell"], learningRules, "link"),
});

export const Link = meta.story({ name: "link" });
