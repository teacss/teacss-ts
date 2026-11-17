import { expect, test } from "bun:test";
import { renderDemo } from "@teacss/storybooks/testing";
import { Table } from "./components/table.stories";

test("pinned table footer counts the rendered rows and active states", () => {
  const html = renderDemo(Table.Component);
  const pinnedTable = html.split(/<table class="[^"]*\btable--pin-rows\b[^"]*">/u)[1]?.split("</table>")[0];
  const body = pinnedTable?.split("<tbody")[1]?.split("</tbody>")[0];
  const footer = pinnedTable?.split("<tfoot")[1]?.split("</tfoot>")[0];

  expect(body).toBeDefined();
  expect(footer).toBeDefined();
  const renderedMembers = body?.match(/<tr\b/g)?.length ?? 0;
  const renderedActive = body?.match(/>Active<\/td>/g)?.length ?? 0;
  expect(footer).toContain(`${renderedMembers} members`);
  expect(footer).toContain(`${renderedActive} active`);
});
