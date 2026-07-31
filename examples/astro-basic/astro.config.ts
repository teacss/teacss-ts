import { defineConfig } from "astro/config";
import { pluginTeacss } from "@teacss/astro";

export default defineConfig({
  integrations: [pluginTeacss()],
});
