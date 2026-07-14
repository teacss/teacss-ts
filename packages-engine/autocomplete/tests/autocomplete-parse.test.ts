import { describe, expect, it } from "bun:test";
import { parseAutocomplete } from "@teacss/autocomplete";

describe("autocomplete-parse", () => {
  it("reports unknown hyphenated shorthand placeholders", () => {
    const parsed = parseAutocomplete("sample:<missing-value>");

    expect(parsed.errors.map((error) => error.message)).toEqual(["Unknown template shorthand: <missing-value>"]);
  });

  it("keeps CSS function parentheses literal when they are not an alternative group", () => {
    const parsed = parseAutocomplete("marker-start:url(#arrow)");

    expect(parsed.suggest("marker-start:")).toEqual(["marker-start:url(#arrow)"]);
  });
  it("works", () => {
    const parsed = parseAutocomplete("prefix-(border|b)-(solid|dashed|dotted|double|hidden|none)(-suffix|)");
    expect(parsed.parts).toMatchInlineSnapshot(`
        [
          {
            "type": "static",
            "value": "prefix-",
          },
          {
            "type": "group",
            "values": [
              "border",
              "b",
            ],
          },
          {
            "type": "static",
            "value": "-",
          },
          {
            "type": "group",
            "values": [
              "solid",
              "dashed",
              "dotted",
              "double",
              "hidden",
              "none",
            ],
          },
          {
            "type": "group",
            "values": [
              "-suffix",
              "",
            ],
          },
        ]
      `);
    expect(parsed.suggest("prefix-b-do")).toMatchInlineSnapshot(`
        [
          "prefix-b-dotted-suffix",
          "prefix-b-double-suffix",
          "prefix-b-dotted",
          "prefix-b-double",
        ]
      `);
    expect(parsed.suggest("prefix-border-")).toMatchInlineSnapshot(`
        [
          "prefix-border-solid-suffix",
          "prefix-border-dashed-suffix",
          "prefix-border-dotted-suffix",
          "prefix-border-double-suffix",
          "prefix-border-hidden-suffix",
          "prefix-border-none-suffix",
          "prefix-border-solid",
          "prefix-border-dashed",
          "prefix-border-dotted",
          "prefix-border-double",
          "prefix-border-hidden",
          "prefix-border-none",
        ]
      `);
  });

  it("shorthands", () => {
    const parsed = parseAutocomplete("(m|p)<directions>-<num>");
    expect(parsed.suggest("pt-")).toMatchInlineSnapshot(`
      [
        "pt-0",
        "pt-1",
        "pt-2",
        "pt-3",
        "pt-4",
        "pt-5",
        "pt-6",
        "pt-8",
        "pt-10",
        "pt-12",
        "pt-24",
        "pt-36",
      ]
    `);

    const parsed2 = parseAutocomplete(
      "text-<size>",
      {},
      {
        size: "(sm|md|lg|xl)",
      },
    );
    expect(parsed2.suggest("text-")).toMatchInlineSnapshot(`
      [
        "text-sm",
        "text-md",
        "text-lg",
        "text-xl",
      ]
    `);

    const parsed3 = parseAutocomplete("w-<percentage>");
    expect(parsed3.suggest("w-")).toMatchInlineSnapshot(`
      [
        "w-10%",
        "w-20%",
        "w-30%",
        "w-40%",
        "w-50%",
        "w-60%",
        "w-70%",
        "w-80%",
        "w-90%",
        "w-100%",
      ]
    `);
  });

  it("theme", () => {
    const parsed = parseAutocomplete("text-$colors|fontSize", {
      colors: {
        red: {
          100: "red",
          200: "darkred",
        },
        green: "green",
        yellow: "yellow",
        magenta: {
          100: "magenta",
          200: "darkmagenta",
        },
      },
      fontSize: {
        sm: "0.5em",
        md: "1em",
        lg: "1.5em",
        xl: "2em",
      },
    });
    expect(parsed.parts).toMatchInlineSnapshot(`
        [
          {
            "type": "static",
            "value": "text-",
          },
          {
            "objects": [
              {
                "green": "green",
                "magenta": {
                  "100": "magenta",
                  "200": "darkmagenta",
                },
                "red": {
                  "100": "red",
                  "200": "darkred",
                },
                "yellow": "yellow",
              },
              {
                "lg": "1.5em",
                "md": "1em",
                "sm": "0.5em",
                "xl": "2em",
              },
            ],
            "type": "theme",
          },
        ]
      `);
    expect(parsed.suggest("text-m")).toMatchInlineSnapshot(`
        [
          "text-magenta",
          "text-md",
        ]
    `);
  });

  it("does not resolve inherited shorthand or theme keys", () => {
    const inheritedShorthand = parseAutocomplete("x-<toString>");
    expect(inheritedShorthand.errors.map((error) => error.message)).toEqual(["Unknown template shorthand: <toString>"]);

    const values = Object.assign(Object.create({ inherited: { bad: "bad" } }), { own: { good: "good" } });
    const parsed = parseAutocomplete("x-$values", { values });
    expect(parsed.suggest("x-", "fuzzy")?.includes("x-inherited-bad")).toEqual(false);
  });
});
