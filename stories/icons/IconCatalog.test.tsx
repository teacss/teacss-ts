import { describe, expect, it } from "bun:test";
import { icons as bxl } from "@iconify-json/bxl";
import { icons as carbon } from "@iconify-json/carbon";
import { icons as cryptocurrency } from "@iconify-json/cryptocurrency-color";
import { icons as flagpack } from "@iconify-json/flagpack";
import { icons as lucide } from "@iconify-json/lucide";
import { renderStoryNode } from "@teacss/storybooks/testing";
import { CarbonDemo } from "./CarbonDemo";
import { CryptocurrencyDemo } from "./CryptocurrencyDemo";
import { FlagpackDemo } from "./FlagpackDemo";
import { collectionEntries } from "./IconCatalog";
import { LogoDemo } from "./LogoDemo";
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
  it("renders the Boxicons Brands logo collection with copyable TeaCSS names", () => {
    const html = renderStoryNode(<LogoDemo />);
    const entries = collectionEntries(bxl);

    expect((html.match(/data-icon-cell=/g) ?? []).length).toEqual(entries.length);
    expect(html.includes('title="icon:logo-github"')).toEqual(true);
    expect(html.includes('viewBox="0 0 24 24"')).toEqual(true);
  });

  it("renders every lucide icon as a copy button carrying the class name", () => {
    const html = renderStoryNode(<LucideDemo />);
    const entries = collectionEntries(lucide);

    expect((html.match(/<svg/g) ?? []).length).toEqual(entries.length);
    expect((html.match(/data-icon-cell=/g) ?? []).length).toEqual(entries.length);
    expect(html.includes('title="icon:lucide-house"')).toEqual(true);
    expect(html.includes('title="icon:lucide-house"')).toEqual(true);
    expect(html.includes('viewBox="0 0 24 24"')).toEqual(true);
  });

  it("renders every flagpack icon on its own aspect ratio", () => {
    const html = renderStoryNode(<FlagpackDemo />);
    const entries = collectionEntries(flagpack);

    expect((html.match(/<svg/g) ?? []).length).toEqual(entries.length);
    expect(html.includes('title="icon:flagpack-nl"')).toEqual(true);
    expect(html.includes('viewBox="0 0 32 24"')).toEqual(true);
  });

  it("renders every crypto icon, including ids starting with a digit", () => {
    const html = renderStoryNode(<CryptocurrencyDemo />);
    const entries = collectionEntries(cryptocurrency);

    expect((html.match(/<svg/g) ?? []).length).toEqual(entries.length);
    expect(html.includes('title="icon:crypto-btc"')).toEqual(true);
    expect(html.includes('title="icon:crypto-0xbtc"')).toEqual(true);
    expect(html.includes('viewBox="0 0 32 32"')).toEqual(true);
    // Coins carry their own brand colors rather than currentColor.
    expect(html.includes("#F7931A")).toEqual(true);
  });

  it("renders every carbon icon", () => {
    const html = renderStoryNode(<CarbonDemo />);
    const entries = collectionEntries(carbon);

    expect((html.match(/<svg/g) ?? []).length).toEqual(entries.length);
    expect(html.includes('title="icon:carbon-sun"')).toEqual(true);
    expect(html.includes('viewBox="0 0 32 32"')).toEqual(true);
  });

  it("names an alias after itself and points at what it aliases", () => {
    const html = renderStoryNode(<LucideDemo />);

    expect(html.includes('title="icon:lucide-alarm-check — alias of alarm-clock-check"')).toEqual(true);
  });

  it("names each tile Copy <name> and shows no selected-icon panel", () => {
    const html = renderStoryNode(<FlagpackDemo />);
    expect(html).toContain('<span class="sr-only">Copy </span>nl</span>');
    expect(html).toContain("Click an icon to copy its class.");
    expect(html).not.toContain("selected-icon");
    expect(html).not.toContain("Generated CSS");
    expect(html).toContain('<p class="sr-only" role="status"></p>');
  });
});
