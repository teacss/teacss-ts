import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { RuleReferenceProvider } from "./DemoCanvas";
import { StandardGeneratedDemo, standardGeneratedGlobalRows, standardGeneratedValueRow } from "./StandardGeneratedSections";

it("builds shared value and CSS-wide reference rows", () => {
  expect(standardGeneratedValueRow("gap", "gap", "$x", "var(--x)", "Uses a variable.")).toEqual({
    className: "gap:$x",
    css: "gap:var(--x);",
    guidance: "Uses a variable.",
    value: "$x",
  });
  expect(standardGeneratedGlobalRows("gap", "gap", ["initial"]).map(({ className }) => className)).toEqual(["gap:inherit", "gap:revert", "gap:revert-layer", "gap:unset"]);
});

describe("StandardGeneratedDemo", () => {
  it("uses the outer generated reference when a reused demo has no rows in its local table", () => {
    const html = renderToStaticMarkup(
      <RuleReferenceProvider reference={<span data-token="offset-path:none">offset-path:none</span>}>
        <StandardGeneratedDemo guidance={() => "Guidance"} intro="Defines a motion path." note="Compare paths." property="offset-path" table={{}} title="offset-path">
          <div className="offset-path:none">No path</div>
        </StandardGeneratedDemo>
      </RuleReferenceProvider>,
    );

    expect(html.includes('data-token-reference="collapsed"')).toEqual(true);
    expect(html.includes('data-token="offset-path:none"')).toEqual(false);
  });
});
