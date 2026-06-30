import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { DemoCanvas } from "./DemoCanvas";

test("DemoCanvas links property intros to W3C CSS references", () => {
  const html = renderToStaticMarkup(
    <DemoCanvas title="margin" intro="Adds outside spacing.">
      <div>demo body</div>
    </DemoCanvas>,
  );

  expect(html).toContain("W3C CSS: margin");
  expect(html).toContain("https://www.w3.org/Style/CSS/all-properties.en.html#:~:text=margin");
  expect(html).not.toContain("MDN:");
});
