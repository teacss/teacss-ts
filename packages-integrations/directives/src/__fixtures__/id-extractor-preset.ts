import type { Preset } from "@teacss/core";

const preset: Preset = {
  name: "id-extractor",
  extractors: [
    {
      name: "id-extractor",
      extract({ id }) {
        return id?.endsWith(".tea") ? ["source:matched"] : [];
      },
    },
  ],
  rules: [["source:matched", { color: "red" }]],
};

export default preset;
