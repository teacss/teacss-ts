import { describe, expect, it } from "bun:test";
import { type ClassProp, defineVariants, type VariantProps } from "./index";

function captureError(run: () => unknown): unknown {
  try {
    run();
  } catch (error) {
    return error;
  }
  return undefined;
}

function assertTypeContracts() {
  const defaultsOnly = defineVariants({ defaults: "d:block" });

  // @ts-expect-error Defaults-only composers accept class props, not arbitrary variants.
  defaultsOnly({ arbitrary: "value" });

  // @ts-expect-error ClassProp only accepts className.
  const legacyClassProp: ClassProp = { class: "legacy" };
  void legacyClassProp;

  defineVariants({
    variants: {
      tone: {
        primary: "primary",
      },
    },
    compoundVariants: [
      // @ts-expect-error Compound variants only accept className.
      { tone: "primary", class: "legacy" },
    ],
  });

  defineVariants({
    // @ts-expect-error class is a reserved variant name.
    variants: {
      class: {
        compact: "compact-variant",
      },
    },
  });

  defineVariants({
    // @ts-expect-error className is a reserved variant name.
    variants: {
      className: {
        compact: "compact-variant",
      },
    },
  });
}
void assertTypeContracts;

describe("variant composition", () => {
  it("exports defaults-only class composition from the package entry", () => {
    const styles = defineVariants({ defaults: "d:flex align-items:center" });
    const nullVariants = defineVariants({ defaults: "d:block", variants: null });

    expect(typeof defineVariants).toEqual("function");
    expect(styles()).toEqual("d:flex align-items:center");
    expect(styles({ className: "justify-content:center" })).toEqual("d:flex align-items:center justify-content:center");
    expect(nullVariants({ className: "p:2" })).toEqual("d:block p:2");
  });

  it("does not read legacy class fields from untyped callers", () => {
    const callerStyles = defineVariants({ defaults: "base" });

    expect(callerStyles({ class: "legacy-caller" } as never)).toEqual("base");
  });

  it("rejects reserved variant names", () => {
    const dynamicVariants: Record<string, Record<string, string>> = {
      class: {
        compact: "compact-variant",
      },
    };
    const classError = captureError(() =>
      defineVariants({
        variants: dynamicVariants,
      }),
    );
    const classNameError = captureError(() =>
      defineVariants({
        variants: {
          className: {
            compact: "compact-variant",
          },
        },
      } as never),
    );

    expect(classError instanceof TypeError).toEqual(true);
    expect(classError instanceof Error ? classError.message : undefined).toEqual('[TeaCSS variants] "class" is a reserved variant name');
    expect(classNameError instanceof TypeError).toEqual(true);
    expect(classNameError instanceof Error ? classNameError.message : undefined).toEqual('[TeaCSS variants] "className" is a reserved variant name');
  });

  it("rejects class as an untyped compound condition", () => {
    const error = captureError(() =>
      defineVariants({
        variants: {
          tone: {
            primary: "tone-primary",
          },
        },
        compoundVariants: [{ tone: "primary", class: "legacy-condition", className: "compound" }],
      } as never),
    );

    expect(error instanceof TypeError).toEqual(true);
    expect(error instanceof Error ? error.message : undefined).toEqual('[TeaCSS variants] "class" is a reserved variant name');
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
    expect(styles({ ...props, className: "caller" })).toEqual("p:1 d:block p:3 color:red caller");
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

  it("preserves empty and nullish fallback keys", () => {
    const fallbackStyles = defineVariants({
      variants: {
        state: {
          "": "empty",
          fallback: "fallback",
        },
      },
      defaultVariants: {
        state: "fallback",
      },
    });
    const nullStyles = defineVariants({
      variants: {
        state: {
          null: "null-key",
        },
      },
      defaultVariants: {
        state: null,
      },
    });
    const undefinedStyles = defineVariants({
      variants: {
        state: {
          undefined: "undefined-key",
        },
      },
    });

    expect(fallbackStyles({ state: "" })).toEqual("fallback");
    expect(nullStyles()).toEqual("null-key");
    expect(undefinedStyles()).toEqual("undefined-key");
  });

  it("supports choice keys that overlap Object.prototype", () => {
    const choices = Object.fromEntries([
      ["__proto__", "proto-choice"],
      ["toString", "string-choice"],
    ]) as Record<"__proto__" | "toString", string>;
    const styles = defineVariants({
      variants: {
        state: choices,
      },
    });

    expect(styles({ state: "__proto__" })).toEqual("proto-choice");
    expect(styles({ state: "toString" })).toEqual("string-choice");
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
        { tone: "primary", size: "small", className: "default-compound" },
        { tone: ["primary", "danger"], size: "large", className: "large-compound" },
        { tone: "danger", size: "large", className: "fallback-class-name" },
      ],
    });

    expect(styles()).toEqual("base tone-primary size-small default-compound");
    expect(styles({ tone: "danger", size: "large", className: "caller" })).toEqual("base tone-danger size-large large-compound fallback-class-name caller");
  });

  it("matches compounds from own enumerable selections", () => {
    const styles = defineVariants({
      variants: {
        tone: {
          default: "tone-default",
          hidden: "tone-hidden",
          inherited: "tone-inherited",
        },
      },
      defaultVariants: {
        tone: "default",
      },
      compoundVariants: [
        { tone: "default", className: "compound-default" },
        { tone: "hidden", className: "compound-hidden" },
        { tone: "inherited", className: "compound-inherited" },
      ],
    });
    const hiddenProps = Object.defineProperty({}, "tone", {
      value: "hidden",
      enumerable: false,
    }) as { tone: "hidden" };
    const inheritedProps = Object.create({ tone: "inherited" }) as { tone: "inherited" };

    expect(styles(hiddenProps)).toEqual("tone-hidden compound-default");
    expect(styles(inheritedProps)).toEqual("tone-inherited compound-default");
    expect(styles({ tone: undefined })).toEqual("tone-default compound-default");
  });

  it("reads mutable default selections consistently", () => {
    const defaultVariants: { tone: "primary" | "danger" } = {
      tone: "primary",
    };
    const styles = defineVariants({
      variants: {
        tone: {
          primary: "tone-primary",
          danger: "tone-danger",
        },
      },
      defaultVariants,
      compoundVariants: [
        { tone: "primary", className: "primary-compound" },
        { tone: "danger", className: "danger-compound" },
      ],
    });

    expect(styles()).toEqual("tone-primary primary-compound");

    defaultVariants.tone = "danger";
    expect(styles()).toEqual("tone-danger danger-compound");
  });
});
