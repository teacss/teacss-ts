import { icons } from "@iconify-json/cryptocurrency-color";
import { IconCatalog } from "./IconCatalog";

export function CryptocurrencyDemo({ args }: { args?: Record<string, unknown> } = {}) {
  return (
    <IconCatalog
      args={args}
      collection={icons}
      prefix="icon:crypto"
      title="crypto"
      intro={
        <>
          The crypto collection is the preset's coin and token set — Iconify's Cryptocurrency Color — drawn on a 32×32 grid and named by ticker — including ones that start with a digit, such as <code>icon:crypto-0xbtc</code>. Each coin keeps its own brand colors, so <code>mode: "auto"</code> compiles them to a{" "}
          <a href="https://www.w3.org/TR/css-backgrounds-3/#the-background-image" target="_blank" rel="noreferrer" className="text-color:$teacss-accent">
            W3C CSS background image
          </a>{" "}
          rather than a mask, and they ignore the surrounding text color. Browse the set at{" "}
          <a href="https://github.com/spothq/cryptocurrency-icons" target="_blank" rel="noreferrer" className="text-color:$teacss-accent">
            cryptocurrency-icons
          </a>
          .
        </>
      }
    />
  );
}
