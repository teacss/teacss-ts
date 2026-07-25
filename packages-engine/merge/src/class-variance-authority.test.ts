import { describe, expect, it } from "bun:test";
import { defineVariants, type VariantProps } from "./index";

function assertTypeContracts() {
  const defaultsOnly = defineVariants({ defaults: "d:block" });

  // @ts-expect-error Defaults-only composers accept class props, not arbitrary variants.
  defaultsOnly({ arbitrary: "value" });
}
void assertTypeContracts;

describe("defineVariants", () => {
  it("exports defaults-only class composition from the package entry", () => {
    const styles = defineVariants({ defaults: "d:flex align-items:center" });
    const nullVariants = defineVariants({ defaults: "d:block", variants: null });

    expect(typeof defineVariants).toEqual("function");
    expect(styles()).toEqual("d:flex align-items:center");
    expect(styles({ className: "justify-content:center" })).toEqual("d:flex align-items:center justify-content:center");
    expect(nullVariants({ class: "p:2" })).toEqual("d:block p:2");
  });

  it("composes variants, defaults, and caller classes without semantic merging", () => {
    const styles = defineVariants({
      defaults: "p:1 d:block",
      variants: {
        tone: {
          primary: "p:2 color:blue",
          secondary: "p:3 color:red",
        },
      },
      defaultVariants: {
        tone: "primary",
      },
    });
    const props: VariantProps<typeof styles> = { tone: "secondary" };

    expect(styles()).toEqual("p:1 d:block p:2 color:blue");
    expect(styles({ ...props, class: "caller" })).toEqual("p:1 d:block p:3 color:red caller");
    expect(styles({ tone: null })).toEqual("p:1 d:block");
  });

  it("preserves explicit false and zero variant values", () => {
    const styles = defineVariants({
      variants: {
        enabled: {
          true: "enabled",
          false: "disabled",
        },
        count: {
          0: "count-zero",
          1: "count-one",
        },
      },
      defaultVariants: {
        enabled: true,
        count: 1,
      },
    });

    expect(styles()).toEqual("enabled count-one");
    expect(styles({ enabled: false, count: 0 })).toEqual("disabled count-zero");
  });

  it("matches scalar and multi-value compound variants against resolved defaults", () => {
    const styles = defineVariants({
      defaults: "base",
      variants: {
        tone: {
          primary: "tone-primary",
          danger: "tone-danger",
        },
        size: {
          small: "size-small",
          large: "size-large",
        },
      },
      defaultVariants: {
        tone: "primary",
        size: "small",
      },
      compoundVariants: [
        { tone: "primary", size: "small", class: "default-compound" },
        { tone: ["primary", "danger"], size: "large", className: "large-compound" },
      ],
    });

    expect(styles()).toEqual("base tone-primary size-small default-compound");
    expect(styles({ tone: "danger", size: "large", className: "caller" })).toEqual("base tone-danger size-large large-compound caller");
  });
});
