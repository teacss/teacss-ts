import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Philosophy } from "./Philosophy";

test("philosophy guide teaches the beginner mental model", () => {
  const html = renderToStaticMarkup(<Philosophy />);

  expect(html).toContain("predictability over brevity");
  expect(html).toContain("(property:value | keyword)[!](@cond)*");
  expect(html).toContain(`<span class="syntax-property">bg-color</span><span class="syntax-value">:red-500</span><span class="syntax-condition">@hover</span><span class="syntax-condition">@md</span>`);
  expect(html).toContain(`<span class="syntax-at-rule">@preset</span> <span class="syntax-string">&quot;@teacss/preset-standard&quot;</span>`);
  expect(html).toContain("There is no <code>teacss.config.*</code>");
  expect(html).toContain("Scan source");
  expect(html).toContain("Parse token");
  expect(html).toContain("Resolve conditions");
  expect(html).toContain("Match rules");
  expect(html).toContain("Generate CSS");
  expect(html).toContain("m:$gap|1rem");
  expect(html).toContain("@apply");
  expect(html).toContain("cn");
});
