import { icons } from "@iconify-json/bxl";
import { IconCatalog } from "./IconCatalog";

export function BrandsDemo({ args }: { args?: Record<string, unknown> } = {}) {
  return (
    <IconCatalog
      args={args}
      collection={icons}
      prefix="icon:brands"
      title="brands"
      intro={
        <>
          Boxicons Brands contains monochrome brand and social logos on a 24×24 grid. Use <code>icon:brands-github</code> or search below for a name. The icons follow the surrounding text color through a{" "}
          <a href="https://www.w3.org/TR/css-masking-1/#the-mask" target="_blank" rel="noreferrer" className="text-color:$teacss-accent">
            CSS mask
          </a>
          . Browse the original set at{" "}
          <a href="https://icones.js.org/collection/bxl" target="_blank" rel="noreferrer" className="text-color:$teacss-accent">
            Icônes
          </a>
          .
        </>
      }
    />
  );
}
