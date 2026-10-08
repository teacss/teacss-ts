import { icons } from "@iconify-json/carbon";
import { IconCatalog } from "./IconCatalog";

export function CarbonDemo({ args }: { args?: Record<string, unknown> } = {}) {
  return (
    <IconCatalog
      args={args}
      collection={icons}
      prefix="icon:carbon"
      title="carbon"
      intro={
        <>
          Carbon is IBM's design-system set: product and data-visualization icons drawn on a 32×32 grid, many paired with an <code>-alt</code> or filled counterpart. Every glyph draws in <code>currentColor</code>, so <code>mode: "auto"</code> compiles them to a{" "}
          <a href="https://www.w3.org/TR/css-masking-1/#the-mask" target="_blank" rel="noreferrer" className="text-color:$teacss-accent">
            W3C CSS mask
          </a>{" "}
          and they take the surrounding text color. Browse the set at{" "}
          <a href="https://carbondesignsystem.com/elements/icons/library/" target="_blank" rel="noreferrer" className="text-color:$teacss-accent">
            carbondesignsystem.com
          </a>
          .
        </>
      }
    />
  );
}
