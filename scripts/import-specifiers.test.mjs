import { expect, test } from "bun:test";
import { importSpecifiers } from "./import-specifiers.mjs";

test("finds module references without treating bundled messages as imports", () => {
  const code = `
    const message = "import of '%s' by %s is not supported; imported from \\"%s\\"";
    import value from "static-package";
    export { other } from "export-package";
    const lazy = import("dynamic-package");
  `;

  expect(importSpecifiers(code)).toEqual(["static-package", "export-package", "dynamic-package"]);
});
