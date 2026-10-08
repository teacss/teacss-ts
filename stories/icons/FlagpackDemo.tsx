import { icons } from "@iconify-json/flagpack";
import { IconCatalog } from "./IconCatalog";

export function FlagpackDemo({ args }: { args?: Record<string, unknown> } = {}) {
  return (
    <IconCatalog
      args={args}
      collection={icons}
      prefix="icon:flagpack"
      title="flagpack"
      intro={
        <>
          Flagpack is the preset's country-flag set, drawn on a 32×24 grid and named by lowercase ISO country code. Flags are multicolor, so <code>mode: "auto"</code> compiles them to a{" "}
          <a href="https://www.w3.org/TR/css-backgrounds-3/#the-background-image" target="_blank" rel="noreferrer" className="text-color:$teacss-accent">
            W3C CSS background image
          </a>{" "}
          instead of a mask, and they ignore the surrounding text color. Browse the set at{" "}
          <a href="https://flagpack.xyz/" target="_blank" rel="noreferrer" className="text-color:$teacss-accent">
            flagpack.xyz
          </a>
          .
        </>
      }
    />
  );
}
