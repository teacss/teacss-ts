import { describe, expect, test } from "bun:test";
import { theme } from "../src/themes";

type Palette = Record<string, Record<string, string>>;
type Channels = [number, number, number];

const light = theme.colors as Palette;
const dark = theme.modes.dark.colors as Palette;
const modes = [
  ["light", light],
  ["dark", dark],
] as const;

/** The linear sRGB channels of an `oklch(L C h)` literal, clipped per channel. */
function oklchLinearSrgb(value: string): Channels | undefined {
  const match = /^oklch\((\S+) (\S+) (\S+)\)$/.exec(value);
  if (match == null) return;
  const lightness = match[1].endsWith("%") ? Number(match[1].slice(0, -1)) / 100 : Number(match[1]);
  const chroma = Number(match[2]);
  const hue = (Number(match[3]) * Math.PI) / 180;
  const [a, b] = [chroma * Math.cos(hue), chroma * Math.sin(hue)];
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const channels: Channels = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  return channels.map((channel) => Math.min(1, Math.max(0, channel))) as Channels;
}

function relativeLuminance([red, green, blue]: Channels): number {
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** Rounded to 8-bit sRGB, as browsers paint it. */
function quantize(linear: number): number {
  const encoded = Math.round((linear <= 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055) * 255) / 255;
  return encoded <= 0.04045 ? encoded / 12.92 : ((encoded + 0.055) / 1.055) ** 2.4;
}

function contrast(first: number, second: number): number {
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

function step(colors: Palette, family: string, name: string): string | undefined {
  return colors[family]?.[name] ?? light[family]?.[name];
}

describe("palette contrast (teacss-rs #632, #638)", () => {
  test("000 on 800 and 850 is at least 3:1 in both modes", () => {
    const failures: string[] = [];
    for (const [mode, colors] of modes) {
      for (const family of Object.keys(light)) {
        const luminance = (name: string) => {
          const channels = oklchLinearSrgb(step(colors, family, name) ?? "");
          return channels && relativeLuminance(channels);
        };
        const text = luminance("000") ?? 1;
        for (const name of ["800", "850"]) {
          const face = luminance(name);
          if (face == null) continue;
          const ratio = contrast(text, face);
          if (ratio < 3) failures.push(`${mode} ${family}-000 on ${family}-${name}: ${ratio.toFixed(3)}`);
        }
      }
    }
    expect(failures).toEqual([]);
  });

  test("documented 4.5:1 text pairs hold as painted in both modes", () => {
    const neutrals = ["gray", "mauve", "slate", "sage", "olive", "sand"];
    const families = Object.keys(light).filter((family) => light[family]["100"]?.startsWith("oklch("));
    const failures: string[] = [];
    for (const [mode, colors] of modes) {
      const luminance = (family: string, name: string) => {
        const channels = oklchLinearSrgb(step(colors, family, name) ?? "");
        if (channels == null) throw new Error(`${mode} ${family}-${name} is not an oklch literal`);
        return relativeLuminance(channels.map(quantize) as Channels);
      };
      const check = (text: [string, string], surface: [string, string]) => {
        const ratio = contrast(luminance(...text), luminance(...surface));
        if (ratio < 4.5) failures.push(`${mode} ${text.join("-")} on ${surface.join("-")}: ${ratio.toFixed(4)}`);
      };
      for (const family of families) {
        for (const text of ["900", "950"]) {
          for (const neutral of neutrals) {
            for (const surface of ["100", "150"]) check([family, text], [neutral, surface]);
            check([neutral, "100"], [family, text]);
          }
        }
        check([family, "950"], [family, "200"]);
        if (neutrals.includes(family)) continue;
        for (const neutral of neutrals) for (const text of ["900", "950"]) for (const surface of ["200", "300"]) check([neutral, text], [family, surface]);
      }
    }
    expect(failures).toEqual([]);
  });
});
