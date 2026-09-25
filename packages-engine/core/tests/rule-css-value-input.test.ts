import { expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";

it("rule-css-value-input", async () => {
  const uno = await createGenerator({
    rules: [["static-rule:test", [{ color: "red" }, { "background-color": "blue" }, "css raw string"]]],
  });
  const { css } = await uno.generate("static-rule:test");
  expect(css).toMatchInlineSnapshot(`
    "/* layer: utilities */
    .static-rule\\:test{color:red;}
    .static-rule\\:test{background-color:blue;}
    css raw string"
  `);
});
