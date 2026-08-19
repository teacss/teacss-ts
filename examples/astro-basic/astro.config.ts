import { teacss } from "@teacss/astro";
import { defineConfig } from "astro/config";

export default defineConfig({
  integrations: [teacss()],
});
