import { type ConflictMeta, createDefiner, createMerger, defineRecipe as defineStandaloneRecipe, type VariantProps } from "@teacss/classes";
import { defineRecipe as defineNormalRecipe, type VariantProps as NormalVariantProps } from "teacss";

type Equal<Left, Right> = (<Value>() => Value extends Left ? 1 : 2) extends <Value>() => Value extends Right ? 1 : 2 ? true : false;
type Assert<Condition extends true> = Condition;

function assertSourceEntryInference() {
  const normal = defineNormalRecipe({
    parts: {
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
  const standalone = defineStandaloneRecipe({
    parts: {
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
  const defineCustomRecipe = createDefiner({
    merge: (...inputs) => inputs.join(" > "),
  });
  const custom = defineCustomRecipe({
    parts: {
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
  const callableOptions = Object.assign(() => undefined, { merge: () => "" });
  const callableDefinition = Object.assign(() => undefined, { parts: { root: "" } });
  const callableRecipeProps = Object.assign(() => undefined, { tone: "neutral" as const });
  const callablePartProps = Object.assign(() => undefined, { className: "p:2", tone: "neutral" as const });

  normal({ tone: "neutral" }).icon({ tone: null, className: "color:red" });
  standalone({ active: false }).root({ active: true, className: "opacity:50" });
  custom({ size: "large" }).root({ size: null, className: "p:2" });

  // @ts-expect-error Public createDefiner rejects callable options.
  createDefiner(callableOptions);

  type ExtractedDefinerOptions = Parameters<typeof createDefiner>[0];
  // @ts-expect-error Extracted public createDefiner options retain the record contract.
  const invalidExtractedDefinerOptions: ExtractedDefinerOptions = callableOptions;
  void invalidExtractedDefinerOptions;

  // @ts-expect-error Public defineRecipe rejects callable definitions.
  defineStandaloneRecipe(callableDefinition);

  // @ts-expect-error Public recipes reject callable props.
  normal(callableRecipeProps);

  // @ts-expect-error Public part resolvers reject callable props.
  normal().icon(callablePartProps);

  type NormalKeys = Assert<Equal<keyof NormalVariantProps<typeof normal>, "tone">>;
  type StandaloneKeys = Assert<Equal<keyof VariantProps<typeof standalone>, "active">>;
  type CustomKeys = Assert<Equal<keyof VariantProps<typeof custom>, "size">>;
  void (0 as unknown as NormalKeys);
  void (0 as unknown as StandaloneKeys);
  void (0 as unknown as CustomKeys);
}

function assertNamedInterfaceInference() {
  interface Flags {
    active: boolean;
    hidden: boolean;
  }
  interface Keywords {
    p: string;
  }
  interface Overlaps {
    p: readonly ["px", "py"];
  }
  interface InvalidKeywords {
    p: symbol;
  }
  interface InvalidOverlaps {
    p: { nope: true };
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

  const keywords: Keywords = { p: "padding" };
  const overlaps: Overlaps = { p: ["px", "py"] };
  const conflicts: ConflictMeta<Keywords, Overlaps> = { keywords, overlaps };
  const invalidKeywords: InvalidKeywords = { p: Symbol("invalid") };
  const invalidOverlaps: InvalidOverlaps = { p: { nope: true } };
  const recipe = defineStandaloneRecipe({
    compoundVariants: [{ className: { root: "" }, tone: "neutral" }] as readonly CompoundEntry[],
    parts: { icon: "", root: "" } as Parts,
    variants: {
      tone: {
        accent: { icon: "" },
        neutral: { root: "" },
      },
    } as Variants,
  });

  createMerger()({ active: true, hidden: false } as Flags);
  createMerger({ conflicts })("p:1");
  createMerger({ conflicts: { keywords, overlaps } })("p:1");
  createMerger({ plugins: [{ conflicts: { keywords, overlaps }, group: (token) => (token.raw === "opaque" ? false : null), name: "named" }] });
  // @ts-expect-error Public ConflictMeta rejects invalid fresh atoms.
  const invalidConflictMeta: ConflictMeta = { keywords: { p: Symbol("invalid") }, overlaps: { p: { nope: true } } };
  // @ts-expect-error Public ConflictMeta rejects callable tables.
  const invalidCallableConflictMeta: ConflictMeta<() => number, {}> = { keywords: () => 1, overlaps: {} };
  // @ts-expect-error Public ConflictMeta rejects array tables.
  const invalidArrayConflictMeta: ConflictMeta<readonly [], {}> = { keywords: [], overlaps: {} };
  // @ts-expect-error Public createMerger rejects invalid named top-level atoms.
  createMerger({ conflicts: { keywords: invalidKeywords, overlaps } });
  // @ts-expect-error Public createMerger rejects callable tables.
  createMerger({ conflicts: { keywords: () => 1, overlaps: {} } });
  // @ts-expect-error Public createMerger rejects invalid named plugin atoms.
  createMerger({ plugins: [{ conflicts: { keywords, overlaps: invalidOverlaps }, name: "invalid" }] });
  // @ts-expect-error Public createMerger rejects unknown options.
  createMerger({ unknown: undefined });
  type ExtractedMergerOptions = NonNullable<Parameters<typeof createMerger>[0]>;
  // @ts-expect-error Utility-type extraction retains the public atom contract.
  const invalidExtractedOptions: ExtractedMergerOptions = { conflicts: { keywords: { p: Symbol("invalid") }, overlaps: { p: { nope: true } } } };
  void invalidConflictMeta;
  void invalidCallableConflictMeta;
  void invalidArrayConflictMeta;
  void invalidExtractedOptions;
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

  const parts: Parts = { icon: "", root: "" };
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
  defineStandaloneRecipe({ parts, variants: optionalInvalidVariants });

  // @ts-expect-error Every branch of a named target union must use known parts.
  defineStandaloneRecipe({ parts, variants: unionInvalidVariants });

  // @ts-expect-error Every branch of a named target union must use valid class values.
  defineStandaloneRecipe({ parts, variants: unionInvalidValueVariants });

  // @ts-expect-error Callable objects cannot masquerade as public parts records.
  defineStandaloneRecipe({ parts: callableParts });

  // @ts-expect-error Callable objects cannot masquerade as public choice targets.
  defineStandaloneRecipe({ parts, variants: { tone: { neutral: callableTarget } } });

  // @ts-expect-error Callable objects cannot masquerade as public compound entries.
  defineStandaloneRecipe({ compoundVariants: [callableCompoundEntry], parts, variants: { tone: { neutral: { root: "" } } } });
}

void assertSourceEntryInference;
void assertNamedInterfaceInference;
void assertNamedTargetValidation;
