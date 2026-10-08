import { icons } from "@iconify-json/lucide";
import { IconCatalog } from "./IconCatalog";

export function LucideDemo({ args }: { args?: Record<string, unknown> } = {}) {
  return (
    <IconCatalog
      args={args}
      collection={icons}
      prefix="icon:lucide"
      title="lucide"
      intro={
        <>
          Lucide is the preset's general-purpose UI set: single-weight outline icons drawn on a 24×24 grid. Every glyph strokes with <code>currentColor</code>, so <code>mode: "auto"</code> compiles them to a{" "}
          <a href="https://www.w3.org/TR/css-masking-1/#the-mask" target="_blank" rel="noreferrer" className="text-color:$teacss-accent">
            W3C CSS mask
          </a>{" "}
          and they take the surrounding text color. Browse the set at{" "}
          <a href="https://lucide.dev/" target="_blank" rel="noreferrer" className="text-color:$teacss-accent">
            lucide.dev
          </a>
          .
        </>
      }
    />
  );
}
