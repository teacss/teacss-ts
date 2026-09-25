import { cn, type Reciper, recipe, type VariantProps } from "@teacss/classes";
import { type VariantProps as NormalVariantProps, recipe as normalRecipe } from "teacss";

type Equal<Left, Right> = (<Value>() => Value extends Left ? 1 : 2) extends <Value>() => Value extends Right ? 1 : 2 ? true : false;
type Assert<Condition extends true> = Condition;

const fixtureReciper: Reciper = recipe;

function assertSourceEntryInference() {
  const normal = normalRecipe({
    className: {
      root: "",
      icon: "",
    },
    variants: {
      tone: {
        neutral: {
          root: "color:gray-700",
        },
      },
    },
  });
  const generated = fixtureReciper({
    className: {
      root: "",
    },
    variants: {
      active: {
        true: {
          root: "opacity:100",
        },
      },
    },
  });
  const sharedRecipe: Reciper = recipe;
  const shared = sharedRecipe({
    className: {
      root: "",
    },
    variants: {
      size: {
        large: {
          root: "p:4",
        },
      },
    },
  });
  const callableDefinition = Object.assign(() => undefined, { className: { root: "" } });
  const callableRecipeProps = Object.assign(() => undefined, { tone: "neutral" as const });
  const callablePartProps = Object.assign(() => undefined, { className: "p:2", tone: "neutral" as const });

  normal({ tone: "neutral" }).icon({ tone: null, className: "color:red" });
  generated({ active: false }).root({ active: true, className: "opacity:50" });
  shared({ size: "large" }).root({ size: null, className: "p:2" });

  // @ts-expect-error Generated recipers reject callable definitions.
  fixtureReciper(callableDefinition);

  // @ts-expect-error Public recipes reject callable props.
  normal(callableRecipeProps);

  // @ts-expect-error Public style resolvers reject callable props.
  normal().icon(callablePartProps);

  type NormalKeys = Assert<Equal<keyof NormalVariantProps<typeof normal>, "tone">>;
  type GeneratedKeys = Assert<Equal<keyof VariantProps<typeof generated>, "active">>;
  type SharedKeys = Assert<Equal<keyof VariantProps<typeof shared>, "size">>;
  void (0 as unknown as NormalKeys);
  void (0 as unknown as GeneratedKeys);
  void (0 as unknown as SharedKeys);
}

function assertNamedInterfaceInference() {
  interface Flags {
    active: boolean;
    hidden: boolean;
  }
  interface Parts {
    icon: string;
    root: string;
  }
  interface ToneChoices {
    accent: { icon: string };
    neutral: { root: string };
  }
  interface Variants {
    tone: ToneChoices;
  }
  interface CompoundEntry {
    className: { root: string };
    tone: "neutral";
  }

  const recipe = fixtureReciper({
    compoundVariants: [{ className: { root: "" }, tone: "neutral" }] as readonly CompoundEntry[],
    className: { icon: "", root: "" } as Parts,
    variants: {
      tone: {
        accent: { icon: "" },
        neutral: { root: "" },
      },
    } as Variants,
  });

  cn({ active: true, hidden: false } as Flags);
  recipe({ tone: "accent" }).icon({ tone: "neutral" });

  type PartKeys = Assert<Equal<keyof ReturnType<typeof recipe>, "icon" | "root">>;
  type Tone = Assert<Equal<VariantProps<typeof recipe>["tone"], "accent" | "neutral" | null | undefined>>;
  void (0 as unknown as PartKeys);
  void (0 as unknown as Tone);
}

function assertNamedTargetValidation() {
  interface Parts {
    icon: string;
    root: string;
  }
  interface OptionalUnknownTargets {
    missing?: undefined;
    root: string;
  }
  interface OptionalInvalidChoices {
    neutral: OptionalUnknownTargets;
  }
  interface OptionalInvalidVariants {
    tone: OptionalInvalidChoices;
  }
  interface UnionInvalidChoices {
    neutral: { root: string } | { missing: string; root: string };
  }
  interface UnionInvalidVariants {
    tone: UnionInvalidChoices;
  }
  interface UnionInvalidValueChoices {
    neutral: { root: string } | { icon: symbol; root: string };
  }
  interface UnionInvalidValueVariants {
    tone: UnionInvalidValueChoices;
  }

  const styles: Parts = { icon: "", root: "" };
  const optionalInvalidVariants: OptionalInvalidVariants = {
    tone: {
      neutral: { missing: undefined, root: "" },
    },
  };
  const unionInvalidVariants: UnionInvalidVariants = {
    tone: {
      neutral: Math.random() > 0.5 ? { root: "" } : { missing: "", root: "" },
    },
  };
  const unionInvalidValueVariants: UnionInvalidValueVariants = {
    tone: {
      neutral: Math.random() > 0.5 ? { root: "" } : { icon: Symbol("invalid"), root: "" },
    },
  };
  const callableParts = Object.assign(() => undefined, { root: "" });
  const callableTarget = Object.assign(() => undefined, { root: "" });
  const callableCompoundEntry = Object.assign(() => undefined, { className: { root: "" }, tone: "neutral" as const });

  // @ts-expect-error Optional unknown targets remain invalid through the public source entry.
  fixtureReciper({ className: styles, variants: optionalInvalidVariants });

  // @ts-expect-error Every branch of a named target union must use known styles.
  fixtureReciper({ className: styles, variants: unionInvalidVariants });

  // @ts-expect-error Every branch of a named target union must use valid class values.
  fixtureReciper({ className: styles, variants: unionInvalidValueVariants });

  // @ts-expect-error Callable objects cannot masquerade as public className records.
  fixtureReciper({ className: callableParts });

  // @ts-expect-error Callable objects cannot masquerade as public choice targets.
  fixtureReciper({ className: styles, variants: { tone: { neutral: callableTarget } } });

  // @ts-expect-error Callable objects cannot masquerade as public compound entries.
  fixtureReciper({ className: styles, compoundVariants: [callableCompoundEntry], variants: { tone: { neutral: { root: "" } } } });
}

void assertSourceEntryInference;
void assertNamedInterfaceInference;
void assertNamedTargetValidation;
