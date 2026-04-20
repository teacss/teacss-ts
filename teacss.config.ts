import { defineConfig, presetStandard } from "@teacss/preset-standard";

export default defineConfig({
  content: {
    filesystem: [
      //
      "./stories/**/*.{js,ts,jsx,tsx}",
      "!./stories/**/*.stories.tsx",
    ],
  },
  presets: [presetStandard()],
});
