import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import type { UserConfig as ViteUserConfig } from "vite";

const vite: ViteUserConfig = {
  plugins: tailwindcss(),
};

export default defineConfig({
  vite,
});
