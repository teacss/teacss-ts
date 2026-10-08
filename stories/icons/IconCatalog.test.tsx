import { describe, expect, it } from "bun:test";
import { icons as bxl } from "@iconify-json/bxl";
import { icons as carbon } from "@iconify-json/carbon";
import { icons as cryptocurrency } from "@iconify-json/cryptocurrency-color";
import { icons as flagpack } from "@iconify-json/flagpack";
import { icons as lucide } from "@iconify-json/lucide";
import { renderStoryNode } from "@teacss/storybooks/testing";
import { BrandsDemo } from "./BrandsDemo";
import { CarbonDemo } from "./CarbonDemo";
import { CryptocurrencyDemo } from "./CryptocurrencyDemo";
import { FlagpackDemo } from "./FlagpackDemo";
import { collectionEntries } from "./IconCatalog";
import { LucideDemo } from "./LucideDemo";

describe("collectionEntries", () => {
  it("lists every visible icon plus its aliases, sorted", () => {
    const entries = collectionEntries(lucide);
    const names = entries.map((entry) => entry.name);

    expect(names.includes("house")).toEqual(true);
    // `alarm-check` is an alias of `alarm-clock-check`.
    const alias = entries.find((entry) => entry.name === "alarm-check");
    expect(alias?.aliasOf).toEqual("alarm-clock-check");
    expect(alias?.body).toEqual(lucide.icons["alarm-clock-check"].body);
    expect([...names].sort((left, right) => left.localeCompare(right))).toEqual(names);
  });

  it("leaves out the deprecated spellings the set hides", () => {
    const hidden = Object.entries(lucide.icons)
      .filter(([, icon]) => (icon as { hidden?: boolean }).hidden)
      .map(([name]) => name);
    const names = new Set(collectionEntries(lucide).map((entry) => entry.name));

    expect(hidden.length > 0).toEqual(true);
    expect(hidden.some((name) => names.has(name))).toEqual(false);
  });
});

describe("icon catalogs", () => {
  it("renders the Boxicons Brands collection with copyable TeaCSS names", () => {
    const html = renderStoryNode(<BrandsDemo />);
    const entries = collectionEntries(bxl);

    expect((html.match(/data-icon-cell=/g) ?? []).length).toEqual(entries.length);
    expect(html.includes('aria-label="icon:brands-github"')).toEqual(true);
    expect(html.includes('viewBox="0 0 24 24"')).toEqual(true);
  });

  it("renders every lucide icon as a selection button carrying the class name", () => {
    const html = renderStoryNode(<LucideDemo />);
    const entries = collectionEntries(lucide);

    expect((html.match(/<svg/g) ?? []).length).toEqual(entries.length);
    expect((html.match(/data-icon-cell=/g) ?? []).length).toEqual(entries.length);
    expect(html.includes('aria-label="icon:lucide-house"')).toEqual(true);
    expect(html.includes('title="icon:lucide-house"')).toEqual(true);
    expect(html.includes('viewBox="0 0 24 24"')).toEqual(true);
  });

  it("renders every flagpack icon on its own aspect ratio", () => {
    const html = renderStoryNode(<FlagpackDemo />);
    const entries = collectionEntries(flagpack);

    expect((html.match(/<svg/g) ?? []).length).toEqual(entries.length);
    expect(html.includes('aria-label="icon:flagpack-nl"')).toEqual(true);
    expect(html.includes('viewBox="0 0 32 24"')).toEqual(true);
  });

  it("renders every crypto icon, including ids starting with a digit", () => {
    const html = renderStoryNode(<CryptocurrencyDemo />);
    const entries = collectionEntries(cryptocurrency);

    expect((html.match(/<svg/g) ?? []).length).toEqual(entries.length);
    expect(html.includes('aria-label="icon:crypto-btc"')).toEqual(true);
    expect(html.includes('aria-label="icon:crypto-0xbtc"')).toEqual(true);
    expect(html.includes('viewBox="0 0 32 32"')).toEqual(true);
    // Coins carry their own brand colors rather than currentColor.
    expect(html.includes("#F7931A")).toEqual(true);
  });

  it("renders every carbon icon", () => {
    const html = renderStoryNode(<CarbonDemo />);
    const entries = collectionEntries(carbon);

    expect((html.match(/<svg/g) ?? []).length).toEqual(entries.length);
    expect(html.includes('aria-label="icon:carbon-sun"')).toEqual(true);
    expect(html.includes('viewBox="0 0 32 32"')).toEqual(true);
  });

  it("names an alias after itself and points at what it aliases", () => {
    const html = renderStoryNode(<LucideDemo />);

    expect(html.includes('aria-label="icon:lucide-alarm-check — alias of alarm-clock-check"')).toEqual(true);
  });

  it("keeps the grid dense while showing the selected class and explicit copy action", () => {
    const html = renderStoryNode(<FlagpackDemo />);
    const grid = html.match(/<ul[^>]*aria-label="flagpack icons"[\s\S]*?<\/ul>/u)?.[0] ?? "";
    expect(grid).not.toBe("");
    expect(grid.includes(">icon:flagpack-")).toEqual(false);
    expect(html).toContain('data-icon-class="">icon:flagpack-nl');
    expect(html).toContain(">Copy class</button>");
    expect(html).toContain('aria-pressed="true" data-icon-cell="nl"');
  });

  it("restores an alias selection from Args without changing the complete collection", () => {
    const html = renderStoryNode(<LucideDemo args={{ scene: "icon", icon: "alarm-check" }} />);
    expect(html).toContain('data-icon-class="">icon:lucide-alarm-check');
    expect(html).toContain("Alias of alarm-clock-check");
    expect((html.match(/data-icon-cell=/g) ?? []).length).toBe(collectionEntries(lucide).length);
    expect(html).not.toContain("Rule unavailable");
  });
});
