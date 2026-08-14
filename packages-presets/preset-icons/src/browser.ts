// Node and browser resolve identically now that icon data is bundled: there
// is no filesystem lookup or CDN fetch left for an environment to differ on.
// The subpath stays so existing `@teacss/preset-icons/browser` imports keep
// working.
export * from "./index";
export { default } from "./index";
