import { type ClassProp, type ConflictMeta, createDefiner, createMerger, type VariantProps } from "./index";

const defineRecipe = createDefiner({
  merge: () => "",
});

type Equal<Left, Right> = (<Value>() => Value extends Left ? 1 : 2) extends <Value>() => Value extends Right ? 1 : 2 ? ((<Value>() => Value extends Right ? 1 : 2) extends <Value>() => Value extends Left ? 1 : 2 ? true : false) : false;

type Assert<Condition extends true> = Condition;

function assertCreateDefinerOptions() {
  const defineCustomRecipe = createDefiner({
    merge(...inputs) {
      return inputs.join(" ");
    },
  });

  defineCustomRecipe({
    parts: {
      root: "d:block",
    },
  });

  // @ts-expect-error createDefiner requires an options record.
  createDefiner();

  // @ts-expect-error createDefiner requires merge.
  createDefiner({});

  // @ts-expect-error merge must be callable.
  createDefiner({ merge: "not-callable" });

  // @ts-expect-error merger is not a compatibility alias.
  createDefiner({ merger: (...inputs: unknown[]) => inputs.join(" ") });

  // @ts-expect-error Fresh options literals reject unknown fields.
  createDefiner({ merge: () => "", unknown: undefined });

  const callableOptions = Object.assign(() => undefined, { merge: () => "" });
  const arrayOptions = Object.assign([], { merge: () => "" });

  // @ts-expect-error Callable objects cannot masquerade as createDefiner options.
  createDefiner(callableOptions);

  // @ts-expect-error Arrays cannot masquerade as createDefiner options.
  createDefiner(arrayOptions);

  type ExtractedDefinerOptions = Parameters<typeof createDefiner>[0];
  // @ts-expect-error Extracted createDefiner options retain the non-callable record contract.
  const invalidExtractedDefinerOptions: ExtractedDefinerOptions = callableOptions;
  // @ts-expect-error Extracted createDefiner options retain the non-array record contract.
  const invalidExtractedArrayOptions: ExtractedDefinerOptions = arrayOptions;
  void invalidExtractedArrayOptions;
  void invalidExtractedDefinerOptions;
}

function assertNamedInterfaceInputs() {
  interface Flags {
    active: boolean;
    hidden: boolean;
  }
  interface Keywords {
    inset: readonly string[];
    p: string;
  }
  interface Overlaps {
    p: readonly ["px", "py"];
  }
  interface Parts {
    icon: string;
    root: string;
  }
  interface NeutralTargets {
    root: string;
  }
  interface AccentTargets {
    icon: string;
  }
  interface ToneChoices {
    accent: AccentTargets;
    neutral: NeutralTargets;
  }
  interface Variants {
    tone: ToneChoices;
  }
  interface CompoundEntry {
    className: { root: string };
    tone: "neutral";
  }
  interface UnknownTargets {
    missing: string;
    root: string;
  }
  interface OptionalUnknownTargets {
    missing?: undefined;
    root: string;
  }
  interface InvalidToneChoices {
    neutral: UnknownTargets;
  }
  interface OptionalInvalidToneChoices {
    neutral: OptionalUnknownTargets;
  }
  interface InvalidVariants {
    tone: InvalidToneChoices;
  }
  interface OptionalInvalidVariants {
    tone: OptionalInvalidToneChoices;
  }
  interface UnionInvalidToneChoices {
    neutral: { root: string } | { missing: string; root: string };
  }
  interface UnionInvalidVariants {
    tone: UnionInvalidToneChoices;
  }
  interface UnionInvalidValueToneChoices {
    neutral: { root: string } | { icon: symbol; root: string };
  }
  interface UnionInvalidValueVariants {
    tone: UnionInvalidValueToneChoices;
  }
  interface OpenInvalidToneChoices {
    neutral: Record<string, string> & { root: string };
  }
  interface OpenInvalidVariants {
    tone: OpenInvalidToneChoices;
  }
  interface SafeToneChoices {
    neutral: { icon: string } | { root: string };
  }
  interface SafeVariants {
    tone: SafeToneChoices;
  }
  interface InvalidCompoundEntry {
    className: UnknownTargets;
    tone: "neutral";
  }
  interface UnionInvalidCompoundEntry {
    className: { root: string } | { missing: string; root: string };
    tone: "neutral";
  }
  interface UnionInvalidValueCompoundEntry {
    className: { root: string } | { icon: symbol; root: string };
    tone: "neutral";
  }
  interface SafeCompoundEntry {
    className: { icon: string } | { root: string };
    tone: "neutral";
  }

  const flags: Flags = { active: true, hidden: false };
  const conflicts: ConflictMeta<Keywords, Overlaps> = {
    keywords: { inset: ["top", "right"], p: "padding" } as Keywords,
    overlaps: { p: ["px", "py"] } as Overlaps,
  };
  interface InvalidKeywords {
    p: symbol;
  }
  interface InvalidOverlaps {
    p: { nope: true };
  }
  const keywords: Keywords = { inset: ["top", "right"], p: "padding" };
  const overlaps: Overlaps = { p: ["px", "py"] };
  const invalidKeywords: InvalidKeywords = { p: Symbol("invalid") };
  const invalidOverlaps: InvalidOverlaps = { p: { nope: true } };
  // @ts-expect-error ConflictMeta rejects invalid atoms in fresh literals.
  const invalidConflictMeta: ConflictMeta = { keywords: { p: Symbol("invalid") }, overlaps: { p: { nope: true } } };
  // @ts-expect-error Conflict tables must be plain record-shaped objects, not callables.
  const invalidCallableConflictMeta: ConflictMeta<() => number, {}> = { keywords: () => 1, overlaps: {} };
  // @ts-expect-error Conflict tables must be plain record-shaped objects, not arrays.
  const invalidArrayConflictMeta: ConflictMeta<readonly [], {}> = { keywords: [], overlaps: {} };
  // @ts-expect-error createMerger rejects invalid atoms in fresh literals.
  createMerger({ conflicts: { keywords: { p: Symbol("invalid") }, overlaps: { p: { nope: true } } } });
  // @ts-expect-error createMerger rejects callable conflict tables before runtime validation.
  createMerger({ conflicts: { keywords: () => 1, overlaps: {} } });
  // @ts-expect-error createMerger validates every known property of named conflict tables.
  createMerger({ conflicts: { keywords: invalidKeywords, overlaps: { p: "padding" } } });
  // @ts-expect-error Plugin conflict tables reject invalid fresh atoms.
  createMerger({ plugins: [{ conflicts: { keywords: { p: Symbol("invalid") }, overlaps: {} }, name: "invalid-fresh" }] });
  // @ts-expect-error Plugin conflict tables validate every known property of named tables.
  createMerger({ plugins: [{ conflicts: { keywords, overlaps: invalidOverlaps }, name: "invalid-named" }] });
  // @ts-expect-error Fresh merger options reject unknown fields.
  createMerger({ unknown: undefined });
  type ExtractedMergerOptions = NonNullable<Parameters<typeof createMerger>[0]>;
  // @ts-expect-error Extracted public options retain the strict conflict-atom contract.
  const invalidExtractedOptions: ExtractedMergerOptions = { conflicts: { keywords: { p: Symbol("invalid") }, overlaps: { p: { nope: true } } } };
  createMerger({
    conflicts: { keywords, overlaps },
    plugins: [{ conflicts: { keywords, overlaps }, group: (token) => (token.raw === "opaque" ? false : null), name: "named" }],
  });
  const parts: Parts = { icon: "", root: "" };
  const variants: Variants = {
    tone: {
      accent: { icon: "" },
      neutral: { root: "" },
    },
  };
  const compoundVariants: readonly CompoundEntry[] = [{ className: { root: "" }, tone: "neutral" }];
  const recipe = defineRecipe({ compoundVariants, parts, variants });
  const invalidVariants: InvalidVariants = { tone: { neutral: { missing: "", root: "" } } };
  const optionalInvalidVariants: OptionalInvalidVariants = { tone: { neutral: { missing: undefined, root: "" } } };
  const unionInvalidVariants: UnionInvalidVariants = { tone: { neutral: Math.random() > 0.5 ? { root: "" } : { missing: "", root: "" } } };
  const unionInvalidValueVariants: UnionInvalidValueVariants = { tone: { neutral: Math.random() > 0.5 ? { root: "" } : { icon: Symbol("invalid"), root: "" } } };
  const openInvalidVariants: OpenInvalidVariants = { tone: { neutral: { root: "" } } };
  const safeVariants: SafeVariants = { tone: { neutral: Math.random() > 0.5 ? { root: "" } : { icon: "" } } };
  const invalidCompoundVariants: readonly InvalidCompoundEntry[] = [{ className: { missing: "", root: "" }, tone: "neutral" }];
  const unionInvalidCompoundVariants: readonly UnionInvalidCompoundEntry[] = [{ className: Math.random() > 0.5 ? { root: "" } : { missing: "", root: "" }, tone: "neutral" }];
  const unionInvalidValueCompoundVariants: readonly UnionInvalidValueCompoundEntry[] = [{ className: Math.random() > 0.5 ? { root: "" } : { icon: Symbol("invalid"), root: "" }, tone: "neutral" }];
  const safeCompoundVariants: readonly SafeCompoundEntry[] = [{ className: Math.random() > 0.5 ? { root: "" } : { icon: "" }, tone: "neutral" }];
  const callableParts = Object.assign(() => undefined, { root: "" });
  const arrayParts = Object.assign([], { root: "" });
  const callableVariants = Object.assign(() => undefined, { tone: { neutral: { root: "" } } });
  const callableChoices = Object.assign(() => undefined, { neutral: { root: "" } });
  const variantsWithCallableChoices = { tone: callableChoices };
  const callableTarget = Object.assign(() => undefined, { root: "" });
  const variantsWithCallableTarget = { tone: { neutral: callableTarget } };
  const arrayTarget = Object.assign([], { root: "" });
  const variantsWithArrayTarget = { tone: { neutral: arrayTarget } };
  const compoundsWithCallableTarget = [{ className: callableTarget, tone: "neutral" as const }];
  const callableCompoundEntry = Object.assign(() => undefined, { className: { root: "" }, tone: "neutral" as const });
  const callableDefinition = Object.assign(() => undefined, { parts });
  const arrayDefinition = Object.assign([], { parts });
  const callableRecipeProps = Object.assign(() => undefined, { tone: "accent" as const });
  const arrayRecipeProps = Object.assign([], { tone: "accent" as const });
  const callablePartProps = Object.assign(() => undefined, { className: "p:2", tone: "neutral" as const });
  const arrayPartProps = Object.assign([], { className: "p:2", tone: "neutral" as const });

  // @ts-expect-error Named choice outputs reject unknown part targets.
  defineRecipe({ parts, variants: invalidVariants });

  // @ts-expect-error Optional unknown target keys cannot bypass named choice validation.
  defineRecipe({ parts, variants: optionalInvalidVariants });

  // @ts-expect-error An invalid branch cannot hide behind a safe union branch.
  defineRecipe({ parts, variants: unionInvalidVariants });

  // @ts-expect-error An invalid value cannot hide behind a safe union branch.
  defineRecipe({ parts, variants: unionInvalidValueVariants });

  // @ts-expect-error Open choice targets cannot promise that every runtime key is a part.
  defineRecipe({ parts, variants: openInvalidVariants });

  // @ts-expect-error Named compound outputs reject unknown part targets.
  defineRecipe({ compoundVariants: invalidCompoundVariants, parts, variants });

  // @ts-expect-error An invalid compound branch cannot hide behind a safe union branch.
  defineRecipe({ compoundVariants: unionInvalidCompoundVariants, parts, variants });

  // @ts-expect-error An invalid compound value cannot hide behind a safe union branch.
  defineRecipe({ compoundVariants: unionInvalidValueCompoundVariants, parts, variants });

  // @ts-expect-error Callable objects cannot masquerade as a parts record.
  defineRecipe({ parts: callableParts });

  // @ts-expect-error Arrays cannot masquerade as a parts record.
  defineRecipe({ parts: arrayParts });

  // @ts-expect-error Callable objects cannot masquerade as a variants record.
  defineRecipe({ parts, variants: callableVariants });

  // @ts-expect-error Callable objects cannot masquerade as a choice table.
  defineRecipe({ parts, variants: variantsWithCallableChoices });

  // @ts-expect-error Callable objects cannot masquerade as a choice target.
  defineRecipe({ parts, variants: variantsWithCallableTarget });

  // @ts-expect-error Arrays cannot masquerade as a choice target.
  defineRecipe({ parts, variants: variantsWithArrayTarget });

  // @ts-expect-error Callable objects cannot masquerade as a compound target.
  defineRecipe({ compoundVariants: compoundsWithCallableTarget, parts, variants });

  // @ts-expect-error Callable objects cannot masquerade as a compound entry.
  defineRecipe({ compoundVariants: [callableCompoundEntry], parts, variants });

  // @ts-expect-error Callable objects cannot masquerade as a complete recipe definition.
  defineRecipe(callableDefinition);

  // @ts-expect-error Arrays cannot masquerade as a complete recipe definition.
  defineRecipe(arrayDefinition);

  // @ts-expect-error Callable objects cannot masquerade as recipe props.
  recipe(callableRecipeProps);

  // @ts-expect-error Arrays cannot masquerade as recipe props.
  recipe(arrayRecipeProps);

  // @ts-expect-error Callable objects cannot masquerade as part props.
  recipe().root(callablePartProps);

  // @ts-expect-error Arrays cannot masquerade as part props.
  recipe().root(arrayPartProps);

  defineRecipe({ compoundVariants: safeCompoundVariants, parts, variants: safeVariants });

  createMerger()(flags);
  createMerger({ conflicts })("p:1");
  void invalidArrayConflictMeta;
  void invalidCallableConflictMeta;
  void invalidExtractedOptions;
  void invalidConflictMeta;
  recipe({ tone: "accent" }).icon({ tone: "neutral" });

  type PartKeys = Assert<Equal<keyof ReturnType<typeof recipe>, "icon" | "root">>;
  type Tone = Assert<Equal<VariantProps<typeof recipe>["tone"], "accent" | "neutral" | null | undefined>>;
  void (0 as unknown as PartKeys);
  void (0 as unknown as Tone);
}

function assertPartsAndTargets() {
  const rootOnly = defineRecipe({
    parts: {
      root: undefined,
    },
  });
  const rootOnlyResult = rootOnly();

  type RootOnlyVariantKeys = Assert<Equal<Extract<keyof VariantProps<typeof rootOnly>, string | number>, never>>;
  type RootOnlyResultKeys = Assert<Equal<keyof typeof rootOnlyResult, "root">>;
  type RootOnlyCarrierIsOpaque = Assert<Equal<(typeof rootOnly)[typeof Symbol.unscopables], never>>;
  void (0 as unknown as RootOnlyVariantKeys);
  void (0 as unknown as RootOnlyResultKeys);
  void (0 as unknown as RootOnlyCarrierIsOpaque);

  rootOnly();
  rootOnly({});
  rootOnlyResult.root();
  rootOnlyResult.root({ className: ["p:2", { "d:block": true }] });
  const rootOnlyComponentProps: VariantProps<typeof rootOnly> & ClassProp = {
    className: "p:2",
  };
  void rootOnlyComponentProps;

  // @ts-expect-error Root-only VariantProps reject primitive values.
  const rootOnlyPrimitiveProps: VariantProps<typeof rootOnly> = 42;
  void rootOnlyPrimitiveProps;

  // @ts-expect-error Root-only VariantProps reject unknown object fields.
  const rootOnlyUnknownProps: VariantProps<typeof rootOnly> = { tone: "neutral" };
  void rootOnlyUnknownProps;

  // @ts-expect-error Recipe props do not accept caller classes.
  rootOnly({ className: "p:2" });

  // @ts-expect-error Root-only recipes have no variant selections.
  rootOnly({ tone: undefined });

  const multipart = defineRecipe({
    parts: {
      root: "d:flex",
      icon: "inline-size:4x",
      label: "",
      0: "order:0",
    },
    variants: {
      tone: {
        neutral: {
          root: "bg-color:gray-100",
          icon: "color:gray-700",
        },
        accent: {
          root: "bg-color:blue-500",
          label: "color:white",
          0: "order:1",
        },
      },
      compoundOnly: {
        on: {},
      },
    },
    compoundVariants: [
      {
        tone: ["neutral", "accent"],
        compoundOnly: "on",
        className: {
          icon: "opacity:80",
        },
      },
    ],
  });
  const multipartResult = multipart({ tone: "accent" });

  type MultipartResultKeys = Assert<Equal<keyof typeof multipartResult, "root" | "icon" | "label" | "0">>;
  type MultipartVariantKeys = Assert<Equal<keyof VariantProps<typeof multipart>, "tone" | "compoundOnly">>;
  type MultipartTone = Assert<Equal<VariantProps<typeof multipart>["tone"], "neutral" | "accent" | null | undefined>>;
  void (0 as unknown as MultipartResultKeys);
  void (0 as unknown as MultipartVariantKeys);
  void (0 as unknown as MultipartTone);

  multipartResult.root({ compoundOnly: "on" });
  multipartResult.icon({ tone: "accent", compoundOnly: "on", className: "opacity:50" });
  multipartResult.label({ tone: null });
  multipartResult[0]({ tone: "neutral" });

  // @ts-expect-error Recipe result mappings are readonly.
  multipartResult.root = () => "";

  // @ts-expect-error Part props reject the reserved class alias.
  multipartResult.root({ class: "p:2" });

  // @ts-expect-error Recipe props reject unknown variants.
  multipart({ unknown: "value" });

  // @ts-expect-error Part props reject unknown variants.
  multipartResult.icon({ unknown: "value" });

  // @ts-expect-error Every definition requires parts.
  defineRecipe({});

  // @ts-expect-error Every definition requires an own root part.
  defineRecipe({ parts: { icon: "" } });

  // @ts-expect-error Choice outputs must be part-target maps, not naked classes.
  defineRecipe({ parts: { root: "" }, variants: { tone: { neutral: "bg-color:gray-100" } } });

  // @ts-expect-error Choice outputs reject unknown part targets.
  defineRecipe({ parts: { root: "" }, variants: { tone: { neutral: { missing: "p:2" } } } });

  // @ts-expect-error Compound outputs reject unknown part targets.
  defineRecipe({ parts: { root: "" }, compoundVariants: [{ className: { missing: "p:2" } }] });

  defineRecipe({
    parts: { root: "" },
    compoundVariants: [
      {
        // @ts-expect-error Compound conditions reject unknown variants.
        unknown: "value",
        className: { root: "p:2" },
      },
    ],
  });

  defineRecipe({
    parts: { root: "" },
    variants: { tone: { neutral: {} } },
    // @ts-expect-error Compound conditions require a non-empty array when written as OR.
    compoundVariants: [{ tone: [], className: { root: "p:2" } }],
  });

  defineRecipe({
    parts: { root: "" },
    variants: { tone: { neutral: {} } },
    // @ts-expect-error An own undefined compound condition is invalid.
    compoundVariants: [{ tone: undefined, className: { root: "p:2" } }],
  });

  // @ts-expect-error Compound className requires at least one part target.
  defineRecipe({ parts: { root: "" }, compoundVariants: [{ className: {} }] });

  const ignoredCompoundSymbol = Symbol("ignored-compound-field");
  defineRecipe({
    parts: { root: "" },
    variants: {
      1: {
        0: {},
      },
    },
    compoundVariants: [
      {
        1: 0,
        [ignoredCompoundSymbol]: "ignored",
        className: { root: "p:2" },
      },
    ],
  });

  // @ts-expect-error Every variant requires at least one choice.
  defineRecipe({ parts: { root: "" }, variants: { tone: {} } });
}

function assertRecipeAndPartProps() {
  const recipe = defineRecipe({
    parts: {
      root: "d:flex",
      icon: "",
    },
    variants: {
      tone: {
        neutral: {
          root: "color:gray-700",
        },
        accent: {
          root: "color:blue-700",
        },
      },
      size: {
        small: {
          icon: "inline-size:3x",
        },
        large: {
          icon: "inline-size:5x",
        },
      },
      compoundOnly: {
        active: {},
      },
    },
    defaultVariants: {
      tone: undefined,
      size: null,
    },
    compoundVariants: [
      {
        tone: "accent",
        compoundOnly: "active",
        className: {
          icon: "opacity:80",
        },
      },
    ],
  });
  const result = recipe({
    tone: undefined,
    size: null,
  });

  const classProp: ClassProp = {
    className: ["p:2", { "d:flex": true }],
  };
  const recipeProps: VariantProps<typeof recipe> = {
    tone: "neutral",
    size: "large",
    compoundOnly: "active",
  };

  recipe(recipeProps);
  recipe.call(undefined, { tone: "neutral" });
  recipe.apply(undefined, [{ tone: "accent" }]);
  result.root({
    ...recipeProps,
    ...classProp,
  });
  result.icon({
    tone: "accent",
    size: "small",
    compoundOnly: "active",
    className: "opacity:50",
  });

  type RecipePropKeys = Assert<Equal<keyof VariantProps<typeof recipe>, "tone" | "size" | "compoundOnly">>;
  type RecipeTone = Assert<Equal<VariantProps<typeof recipe>["tone"], "neutral" | "accent" | null | undefined>>;
  type RecipeSize = Assert<Equal<VariantProps<typeof recipe>["size"], "small" | "large" | null | undefined>>;
  type RecipeParameters = Assert<Equal<Parameters<typeof recipe>, [props?: VariantProps<typeof recipe> | undefined]>>;
  type RecipeReturn = Assert<Equal<ReturnType<typeof recipe>, typeof result>>;
  type ClassPropKeys = Assert<Equal<keyof ClassProp, "className">>;
  void (0 as unknown as RecipePropKeys);
  void (0 as unknown as RecipeTone);
  void (0 as unknown as RecipeSize);
  void (0 as unknown as RecipeParameters);
  void (0 as unknown as RecipeReturn);
  void (0 as unknown as ClassPropKeys);

  // @ts-expect-error ClassProp does not contain the legacy class alias.
  const legacyClassProp: ClassProp = { class: "p:2" };
  void legacyClassProp;

  // @ts-expect-error VariantProps does not contain ClassProp.
  const recipePropsWithClass: VariantProps<typeof recipe> = { className: "p:2" };
  void recipePropsWithClass;

  // @ts-expect-error Recipe calls do not accept ClassProp.
  recipe({ tone: "neutral", className: "p:2" });

  // @ts-expect-error Part calls reject undeclared choices.
  result.root({ tone: "missing" });
}

function assertBooleanSelections() {
  const trueOnly = defineRecipe({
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
    defaultVariants: {
      active: false,
    },
    compoundVariants: [
      {
        active: [true, false],
        className: {
          root: "transition:opacity",
        },
      },
    ],
  });
  const falseOnly = defineRecipe({
    parts: {
      root: "",
    },
    variants: {
      disabled: {
        false: {
          root: "cursor:pointer",
        },
      },
    },
  });
  const bothSides = defineRecipe({
    parts: {
      root: "",
    },
    variants: {
      selected: {
        true: {
          root: "font-weight:700",
        },
        false: {},
      },
    },
  });
  const nonBoolean = defineRecipe({
    parts: {
      root: "",
    },
    variants: {
      tone: {
        neutral: {},
      },
    },
  });
  const widenedBoolean: boolean = Math.random() > 0.5;

  trueOnly({ active: true });
  trueOnly({ active: false });
  trueOnly({ active: widenedBoolean });
  trueOnly({ active: "true" });
  trueOnly().root({ active: widenedBoolean });

  falseOnly({ disabled: true });
  falseOnly({ disabled: false });
  falseOnly({ disabled: widenedBoolean });
  falseOnly({ disabled: "false" });

  bothSides({ selected: true });
  bothSides({ selected: false });
  bothSides({ selected: "true" });
  bothSides({ selected: "false" });

  type TrueOnlySelection = Assert<Equal<VariantProps<typeof trueOnly>["active"], "true" | boolean | null | undefined>>;
  type FalseOnlySelection = Assert<Equal<VariantProps<typeof falseOnly>["disabled"], "false" | boolean | null | undefined>>;
  type BothSidesSelection = Assert<Equal<VariantProps<typeof bothSides>["selected"], "true" | "false" | boolean | null | undefined>>;
  void (0 as unknown as TrueOnlySelection);
  void (0 as unknown as FalseOnlySelection);
  void (0 as unknown as BothSidesSelection);

  // @ts-expect-error A true-only variant rejects the undeclared false string.
  trueOnly({ active: "false" });

  // @ts-expect-error A false-only variant rejects the undeclared true string.
  falseOnly({ disabled: "true" });

  // @ts-expect-error A non-boolean-capable variant rejects booleans.
  nonBoolean({ tone: widenedBoolean });
}

function assertNumericAndEmptySelections() {
  const canonicalNumbers = defineRecipe({
    parts: {
      root: "",
      0: "",
    },
    variants: {
      scale: {
        0: {},
        1: {},
        "-2.5": {},
      },
      1: {
        0: {},
      },
      empty: {
        "": {},
      },
    },
    defaultVariants: {
      scale: 0,
      1: "0",
      empty: "",
    },
  });
  const nonCanonicalNumbers = defineRecipe({
    parts: {
      root: "",
    },
    variants: {
      leadingZero: {
        "01": {},
      },
      decimalSpelling: {
        "1.0": {},
      },
      negativeZero: {
        "-0": {},
      },
      exponent: {
        "1e3": {},
      },
    },
  });
  const widenedNumber: number = 1;
  const canonicalResult = canonicalNumbers();

  canonicalNumbers({ scale: 0 });
  canonicalNumbers({ scale: 1 });
  canonicalNumbers({ scale: -2.5 });
  canonicalNumbers({ scale: "0" });
  canonicalNumbers({ scale: "1" });
  canonicalNumbers({ scale: "-2.5" });
  canonicalNumbers({ 1: 0 });
  canonicalNumbers({ 1: "0" });
  canonicalNumbers({ empty: "" });
  canonicalNumbers({ empty: null });
  canonicalNumbers({ empty: undefined });
  canonicalNumbers()[0]({ scale: 1, empty: "" });

  nonCanonicalNumbers({ leadingZero: "01" });
  nonCanonicalNumbers({ decimalSpelling: "1.0" });
  nonCanonicalNumbers({ negativeZero: "-0" });
  nonCanonicalNumbers({ exponent: "1e3" });

  type CanonicalPartKeys = Assert<Equal<keyof typeof canonicalResult, "root" | "0">>;
  type CanonicalVariantKeys = Assert<Equal<keyof VariantProps<typeof canonicalNumbers>, "scale" | "1" | "empty">>;
  type CanonicalScale = Assert<Equal<VariantProps<typeof canonicalNumbers>["scale"], "0" | "1" | "-2.5" | 0 | 1 | -2.5 | null | undefined>>;
  type EmptySelection = Assert<Equal<VariantProps<typeof canonicalNumbers>["empty"], "" | null | undefined>>;
  void (0 as unknown as CanonicalPartKeys);
  void (0 as unknown as CanonicalVariantKeys);
  void (0 as unknown as CanonicalScale);
  void (0 as unknown as EmptySelection);

  // @ts-expect-error Widened number is not a declared numeric literal choice.
  canonicalNumbers({ scale: widenedNumber });

  // @ts-expect-error A non-canonical leading-zero key does not add numeric 1.
  nonCanonicalNumbers({ leadingZero: 1 });

  // @ts-expect-error A non-canonical decimal spelling does not add numeric 1.
  nonCanonicalNumbers({ decimalSpelling: 1 });

  // @ts-expect-error A negative-zero key does not add numeric 0.
  nonCanonicalNumbers({ negativeZero: 0 });

  // @ts-expect-error An exponent spelling does not add numeric 1000.
  nonCanonicalNumbers({ exponent: 1000 });

  // @ts-expect-error Unknown numeric choices are rejected.
  canonicalNumbers({ scale: 2 });
}

function assertExtensionInference() {
  const parent = defineRecipe({
    parts: {
      root: "d:flex",
      icon: "inline-size:4x",
    },
    variants: {
      tone: {
        neutral: {
          root: "color:gray-700",
        },
      },
      active: {
        true: {
          icon: "opacity:100",
        },
      },
    },
  });
  const child = defineRecipe({
    extend: parent,
    parts: {
      root: "",
      label: "",
    },
    variants: {
      tone: {
        accent: {
          icon: "color:blue-700",
          label: "color:blue-700",
        },
      },
      active: {
        false: {
          root: "opacity:50",
        },
      },
      size: {
        large: {
          root: "p:4",
        },
      },
    },
    defaultVariants: {
      tone: "accent",
      active: false,
      size: "large",
    },
    compoundVariants: [
      {
        tone: ["neutral", "accent"],
        active: true,
        size: "large",
        className: {
          icon: "opacity:80",
          label: "font-weight:700",
        },
      },
    ],
  });
  const nested = defineRecipe({
    extend: child,
    parts: {
      root: "",
      badge: "",
    },
    variants: {
      emphasis: {
        high: {
          badge: "font-weight:700",
        },
      },
    },
  });

  const parentResult = parent({ tone: "neutral", active: false });
  const childResult = child({ tone: "accent", active: "false", size: "large" });
  const nestedResult = nested({ tone: "neutral", active: "true", size: "large", emphasis: "high" });

  type ParentPartKeys = Assert<Equal<keyof typeof parentResult, "root" | "icon">>;
  type ChildPartKeys = Assert<Equal<keyof typeof childResult, "root" | "icon" | "label">>;
  type NestedPartKeys = Assert<Equal<keyof typeof nestedResult, "root" | "icon" | "label" | "badge">>;
  type ParentVariantKeys = Assert<Equal<keyof VariantProps<typeof parent>, "tone" | "active">>;
  type ChildVariantKeys = Assert<Equal<keyof VariantProps<typeof child>, "tone" | "active" | "size">>;
  type NestedVariantKeys = Assert<Equal<keyof VariantProps<typeof nested>, "tone" | "active" | "size" | "emphasis">>;
  type ParentTone = Assert<Equal<VariantProps<typeof parent>["tone"], "neutral" | null | undefined>>;
  type ChildTone = Assert<Equal<VariantProps<typeof child>["tone"], "neutral" | "accent" | null | undefined>>;
  type ParentActive = Assert<Equal<VariantProps<typeof parent>["active"], "true" | boolean | null | undefined>>;
  type ChildActive = Assert<Equal<VariantProps<typeof child>["active"], "true" | "false" | boolean | null | undefined>>;
  void (0 as unknown as ParentPartKeys);
  void (0 as unknown as ChildPartKeys);
  void (0 as unknown as NestedPartKeys);
  void (0 as unknown as ParentVariantKeys);
  void (0 as unknown as ChildVariantKeys);
  void (0 as unknown as NestedVariantKeys);
  void (0 as unknown as ParentTone);
  void (0 as unknown as ChildTone);
  void (0 as unknown as ParentActive);
  void (0 as unknown as ChildActive);

  childResult.icon({ tone: "neutral", active: false, size: "large", className: "opacity:50" });
  childResult.label({ tone: "accent", active: true, size: null });
  nestedResult.root({ emphasis: "high" });
  nestedResult.badge({ tone: "accent", size: "large" });

  // @ts-expect-error Extending does not add child choices to the parent recipe.
  parent({ tone: "accent" });

  // @ts-expect-error Extending does not add child parts to the parent result.
  parentResult.label();

  defineRecipe({
    // @ts-expect-error Arbitrary functions are not valid parents.
    extend: (_props?: { tone?: "neutral" }) => "not-a-recipe",
    parts: {
      root: "",
    },
  });
}

function assertStableDefinitionSchemas() {
  const optionalParts: {
    root: string;
    icon?: string;
  } = {
    root: "",
  };
  const openParts: Record<string, string> & { root: string } = {
    root: "",
  };
  const numericOpenParts: Record<number, string> & { root: string } = {
    root: "",
  };
  const templateOpenParts: { root: string } & { [Name: `part-${string}`]: string } = {
    root: "",
  };
  const unionParts = (
    Math.random() > 0.5
      ? {
          root: "",
          icon: "",
        }
      : {
          root: "",
          label: "",
        }
  ) as { root: string; icon: string } | { root: string; label: string };
  const optionalVariants: {
    tone?: {
      neutral: {
        root: string;
      };
    };
  } = {
    tone: {
      neutral: {
        root: "",
      },
    },
  };
  const openVariants: Record<string, { neutral: { root: string } }> = {
    tone: {
      neutral: {
        root: "",
      },
    },
  };
  const numericOpenVariants: Record<number, { neutral: { root: string } }> = {};
  const templateOpenVariants: { [Name: `variant-${string}`]: { neutral: { root: string } } } = {};
  const unionVariants = (
    Math.random() > 0.5
      ? {
          tone: {
            neutral: {
              root: "",
            },
          },
        }
      : {
          size: {
            small: {
              root: "",
            },
          },
        }
  ) as { tone: { neutral: { root: string } } } | { size: { small: { root: string } } };
  const optionalChoices: {
    neutral?: {
      root: string;
    };
  } = {
    neutral: {
      root: "",
    },
  };
  const openChoices: Record<string, { root: string }> = {
    neutral: {
      root: "",
    },
  };
  const numericOpenChoices: Record<number, { root: string }> = {};
  const templateOpenChoices: { [Name: `choice-${string}`]: { root: string } } = {
    "choice-neutral": {
      root: "",
    },
  };
  const unionChoices = (
    Math.random() > 0.5
      ? {
          neutral: {
            root: "",
          },
        }
      : {
          accent: {
            root: "",
          },
        }
  ) as { neutral: { root: string } } | { accent: { root: string } };
  const firstParent = defineRecipe({
    parts: {
      root: "",
      icon: "",
    },
  });
  const secondParent = defineRecipe({
    parts: {
      root: "",
      label: "",
    },
  });
  const unionParent = Math.random() > 0.5 ? firstParent : secondParent;
  const optionalParent = Math.random() > 0.5 ? firstParent : undefined;

  // @ts-expect-error Optional part keys can promise resolvers absent from the runtime snapshot.
  defineRecipe({ parts: optionalParts });

  // @ts-expect-error Open string part indexes can promise resolvers absent from the runtime snapshot.
  defineRecipe({ parts: openParts });

  // @ts-expect-error Open numeric part indexes can promise resolvers absent from the runtime snapshot.
  defineRecipe({ parts: numericOpenParts });

  // @ts-expect-error Template part indexes can promise resolvers absent from the runtime snapshot.
  defineRecipe({ parts: templateOpenParts });

  // @ts-expect-error Union-valued part schemas do not have one stable runtime key set.
  defineRecipe({ parts: unionParts });

  // @ts-expect-error Optional variant keys can promise selectors absent from the runtime snapshot.
  defineRecipe({ parts: { root: "" }, variants: optionalVariants });

  // @ts-expect-error Open variant indexes can promise selectors absent from the runtime snapshot.
  defineRecipe({ parts: { root: "" }, variants: openVariants });

  // @ts-expect-error Open numeric variant indexes can promise selectors absent from the runtime snapshot.
  defineRecipe({ parts: { root: "" }, variants: numericOpenVariants });

  // @ts-expect-error Template variant indexes can promise selectors absent from the runtime snapshot.
  defineRecipe({ parts: { root: "" }, variants: templateOpenVariants });

  // @ts-expect-error Union-valued variant schemas do not have one stable runtime key set.
  defineRecipe({ parts: { root: "" }, variants: unionVariants });

  // @ts-expect-error Optional choice keys can promise selections absent from the runtime snapshot.
  defineRecipe({ parts: { root: "" }, variants: { tone: optionalChoices } });

  // @ts-expect-error Open choice indexes can promise selections absent from the runtime snapshot.
  defineRecipe({ parts: { root: "" }, variants: { tone: openChoices } });

  // @ts-expect-error Open numeric choice indexes can promise selections absent from the runtime snapshot.
  defineRecipe({ parts: { root: "" }, variants: { tone: numericOpenChoices } });

  // @ts-expect-error Template choice indexes can promise selections absent from the runtime snapshot.
  defineRecipe({ parts: { root: "" }, variants: { tone: templateOpenChoices } });

  // @ts-expect-error Union-valued choice schemas do not have one stable runtime key set.
  defineRecipe({ parts: { root: "" }, variants: { tone: unionChoices } });

  // @ts-expect-error A union-valued parent cannot safely promise either parent API.
  defineRecipe({ extend: unionParent, parts: { root: "" } });

  // @ts-expect-error A conditional parent must be narrowed before extension.
  defineRecipe({ extend: optionalParent, parts: { root: "" } });

  // @ts-expect-error Ordinary object-literal __proto__ syntax does not create an own part key.
  defineRecipe({ parts: { root: "", __proto__: "not-an-own-part" } });

  // @ts-expect-error Ordinary object-literal __proto__ syntax does not create an own variant key.
  defineRecipe({ parts: { root: "" }, variants: { __proto__: { enabled: {} } } });

  // @ts-expect-error Ordinary object-literal __proto__ syntax does not create an own choice key.
  defineRecipe({ parts: { root: "" }, variants: { state: { __proto__: { root: "" } } } });
}

function assertReservedAndUnknownFields() {
  // @ts-expect-error Part names must contain a non-whitespace character.
  defineRecipe({ parts: { root: "", " \t": "" } });

  // @ts-expect-error Variant names must contain a non-whitespace character.
  defineRecipe({ parts: { root: "" }, variants: { "\n": { compact: {} } } });

  // @ts-expect-error class is a reserved part name.
  defineRecipe({ parts: { root: "", class: "" } });

  // @ts-expect-error className is a reserved part name.
  defineRecipe({ parts: { root: "", className: "" } });

  // @ts-expect-error then is a reserved part name.
  defineRecipe({ parts: { root: "", then: "" } });

  // @ts-expect-error toJSON is a reserved part name.
  defineRecipe({ parts: { root: "", toJSON: "" } });

  // @ts-expect-error toString is a reserved part name.
  defineRecipe({ parts: { root: "", toString: "" } });

  // @ts-expect-error valueOf is a reserved part name.
  defineRecipe({ parts: { root: "", valueOf: "" } });

  // @ts-expect-error class is a reserved variant name.
  defineRecipe({ parts: { root: "" }, variants: { class: { compact: {} } } });

  // @ts-expect-error className is a reserved variant name.
  defineRecipe({ parts: { root: "" }, variants: { className: { compact: {} } } });

  // @ts-expect-error Fresh definitions reject unknown fields.
  defineRecipe({ parts: { root: "" }, unknown: undefined });

  // @ts-expect-error anatomy is superseded and is not accepted.
  defineRecipe({ parts: { root: "" }, anatomy: undefined });

  // @ts-expect-error slots is superseded and is not accepted.
  defineRecipe({ parts: { root: "" }, slots: undefined });

  // @ts-expect-error compoundSlots is superseded and is not accepted.
  defineRecipe({ parts: { root: "" }, compoundSlots: undefined });

  // @ts-expect-error base is not a recipe definition field.
  defineRecipe({ parts: { root: "" }, base: undefined });

  // @ts-expect-error defaults is not a recipe definition field.
  defineRecipe({ parts: { root: "" }, defaults: undefined });
}

function assertOpaqueVariantProps() {
  const plainStringFunction = (_props?: { tone?: "neutral" }) => "classes";
  const lookalikeResultFunction = (_props?: { tone?: "neutral" }) => ({
    root: (_partProps?: { tone?: "neutral"; className?: string }) => "classes",
  });
  type ForgedRecipeState = readonly ["@teacss/classes/recipe-state/v1", "root", { readonly tone: "neutral" }];
  const forgedCarrierFunction = (_marker: "@teacss/classes/recipe-state/v1", _impossible: never): ForgedRecipeState => ["@teacss/classes/recipe-state/v1", "root", { tone: "neutral" }];

  type PlainFunctionProps = Assert<Equal<VariantProps<typeof plainStringFunction>, never>>;
  type LookalikeFunctionProps = Assert<Equal<VariantProps<typeof lookalikeResultFunction>, never>>;
  type ForgedCarrierProps = Assert<Equal<VariantProps<typeof forgedCarrierFunction>, never>>;
  type NonFunctionProps = Assert<Equal<VariantProps<{ readonly tone: "neutral" }>, never>>;
  void (0 as unknown as PlainFunctionProps);
  void (0 as unknown as LookalikeFunctionProps);
  void (0 as unknown as ForgedCarrierProps);
  void (0 as unknown as NonFunctionProps);

  defineRecipe({
    // @ts-expect-error A function that copies the legacy carrier signature is not an extendable recipe.
    extend: forgedCarrierFunction,
    parts: {
      root: "",
    },
  });
}

function assertSymbolKeysAreExcluded() {
  const partSymbol = Symbol("part");
  const variantSymbol = Symbol("variant");
  const choiceSymbol = Symbol("choice");
  const targetSymbol = Symbol("target");
  const defaultSymbol = Symbol("default");
  const recipe = defineRecipe({
    parts: {
      root: "",
      [partSymbol]: "",
    },
    variants: {
      tone: {
        primary: {
          root: "",
          [targetSymbol]: "",
        },
        [choiceSymbol]: {
          root: "",
        },
      },
      [variantSymbol]: {
        ignored: {
          root: "",
        },
      },
    },
    defaultVariants: {
      tone: "primary",
      [defaultSymbol]: "ignored",
    },
  });
  const result = recipe();

  type SymbolPartKeys = Assert<Equal<keyof typeof result, "root">>;
  type SymbolVariantKeys = Assert<Equal<keyof VariantProps<typeof recipe>, "tone">>;
  type SymbolChoiceKeys = Assert<Equal<VariantProps<typeof recipe>["tone"], "primary" | null | undefined>>;
  void (0 as unknown as SymbolPartKeys);
  void (0 as unknown as SymbolVariantKeys);
  void (0 as unknown as SymbolChoiceKeys);
}

void assertCreateDefinerOptions;
void assertNamedInterfaceInputs;
void assertPartsAndTargets;
void assertRecipeAndPartProps;
void assertBooleanSelections;
void assertNumericAndEmptySelections;
void assertExtensionInference;
void assertStableDefinitionSchemas;
void assertReservedAndUnknownFields;
void assertOpaqueVariantProps;
void assertSymbolKeysAreExcluded;
