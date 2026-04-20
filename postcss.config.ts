import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import teacss from "@teacss/postcss";

const root = dirname(fileURLToPath(import.meta.url));

export default {
  plugins: [
    teacss({
      cwd: root,
      configOrPath: resolve(root, "teacss.config.ts"),
    }),
  ],
};
