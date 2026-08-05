import { type ClassProp, type ConflictMeta, createDefiner, createMerger, type VariantProps } from "./index";

const typeTestDefiner = createDefiner({
  merge: () => "",
});

type Equal<Left, Right> = (<Value>() => Value extends Left ? 1 : 2) extends <Value>() => Value extends Right ? 1 : 2 ? ((<Value>() => Value extends Right ? 1 : 2) extends <Value>() => Value extends Left ? 1 : 2 ? true : false) : false;

type Assert<Condition extends true> = Condition;

function assertClassNameModes() {
  const plainSingle = typeTestDefiner({
    className: "p:2",
  });
  const plainSingleProps: VariantProps<typeof plainSingle> = {};

  plainSingle({
    className: ["p:4", { "d:block": true }],
  });
  void plainSingleProps;

  type PlainSingleVariantKeys = Assert<Equal<Extract<keyof VariantProps<typeof plainSingle>, string | number>, never>>;
  void (0 as unknown as PlainSingleVariantKeys);

  // @ts-expect-error VariantProps remain a props object even when no variants are declared.
  const primitivePlainSingleProps: VariantProps<typeof plainSingle> = 42;
  void primitivePlainSingleProps;

  // @ts-expect-error VariantProps excludes the caller className accepted by the recipe call.
  const classNamePlainSingleProps: VariantProps<typeof plainSingle> = { className: "p:4" };
  void classNamePlainSingleProps;

  const single = typeTestDefiner({
    className: "d:inline-flex p:2",
    variants: {
      tone: {
        neutral: "bg-color:gray-100",
        accent: "bg-color:blue-500",
      },
    },
    compoundVariants: [
      {
        tone: "accent",
        className: "text-color:white",
      },
    ],
  });
  const singleResult = single({
    tone: "accent",
    className: "p:4",
  });

  type SingleResult = Assert<Equal<typeof singleResult, string>>;
  type SingleVariantKeys = Assert<Equal<keyof VariantProps<typeof single>, "tone">>;
  void (0 as unknown as SingleResult);
  void (0 as unknown as SingleVariantKeys);

  const multiElement = typeTestDefiner({
    className: {
      container: "d:grid",
      header: "font-weight:700",
    },
  });
  const multiElementResult = multiElement();

  type MultiElementResultKeys = Assert<Equal<keyof typeof multiElementResult, "container" | "header">>;
  void (0 as unknown as MultiElementResultKeys);

  // @ts-expect-error Multi-element recipe calls keep caller classes on a resolver.
  multiElement({ className: "p:4" });

  // @ts-expect-error The superseded top-level parts field is not a recipe definition field.
  typeTestDefiner({ parts: { root: "" } });

  // @ts-expect-error Top-level arrays are ambiguous and cannot select a className mode.
  typeTestDefiner({ className: ["p:2"] });

  // @ts-expect-error Multi-element className maps require at least one named class.
  typeTestDefiner({ className: {} });

  const singleChild = typeTestDefiner({
    extend: single,
    className: "rd:2x",
    variants: {
      size: {
        small: "p:1",
      },
    },
  });
  const multiChild = typeTestDefiner({
    extend: multiElement,
    className: {
      icon: "inline-size:4x",
    },
  });

  singleChild({ tone: "neutral", size: "small", className: ["p:2", { "d:block": true }] });
  multiChild().container();
  multiChild().icon();

  // @ts-expect-error Single-element parents cannot be extended by object className maps.
  typeTestDefiner({ extend: single, className: { icon: "" } });

  // @ts-expect-error Multi-element parents cannot be extended by string className values.
  typeTestDefiner({ extend: multiElement, className: "" });

  // @ts-expect-error Single-element variant outputs must be primitive strings.
  typeTestDefiner({ className: "", variants: { tone: { neutral: ["p:2"] } } });

  // @ts-expect-error Single-element compound output must be a primitive string.
  typeTestDefiner({ className: "", compoundVariants: [{ className: { root: "p:2" } }] });

  const ambiguousClassName: string | { readonly icon: string } = Math.random() > 0.5 ? "" : { icon: "" };
  // @ts-expect-error Callers must narrow className before selecting a recipe shape.
  typeTestDefiner({ className: ambiguousClassName });
}

function assertCreateDefinerOptions() {
  const defineCustomRecipe = createDefiner({
    merge(...inputs) {
      return inputs.join(" ");
    },
  });

  defineCustomRecipe({
    className: {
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
  const styles: Parts = { icon: "", root: "" };
  const variants: Variants = {
    tone: {
      accent: { icon: "" },
      neutral: { root: "" },
    },
  };
  const compoundVariants: readonly CompoundEntry[] = [{ className: { root: "" }, tone: "neutral" }];
  const recipe = typeTestDefiner({ className: styles, compoundVariants, variants });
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
  const callableDefinition = Object.assign(() => undefined, { className: styles });
  const arrayDefinition = Object.assign([], { className: styles });
  const callableRecipeProps = Object.assign(() => undefined, { tone: "accent" as const });
  const arrayRecipeProps = Object.assign([], { tone: "accent" as const });
  const callablePartProps = Object.assign(() => undefined, { className: "p:2", tone: "neutral" as const });
  const arrayPartProps = Object.assign([], { className: "p:2", tone: "neutral" as const });

  // @ts-expect-error Named choice outputs reject unknown class targets.
  typeTestDefiner({ className: styles, variants: invalidVariants });

  // @ts-expect-error Optional unknown target keys cannot bypass named choice validation.
  typeTestDefiner({ className: styles, variants: optionalInvalidVariants });

  // @ts-expect-error An invalid branch cannot hide behind a safe union branch.
  typeTestDefiner({ className: styles, variants: unionInvalidVariants });

  // @ts-expect-error An invalid value cannot hide behind a safe union branch.
  typeTestDefiner({ className: styles, variants: unionInvalidValueVariants });

  // @ts-expect-error Open choice targets cannot promise that every runtime key is a slot.
  typeTestDefiner({ className: styles, variants: openInvalidVariants });

  // @ts-expect-error Named compound outputs reject unknown class targets.
  typeTestDefiner({ className: styles, compoundVariants: invalidCompoundVariants, variants });

  // @ts-expect-error An invalid compound branch cannot hide behind a safe union branch.
  typeTestDefiner({ className: styles, compoundVariants: unionInvalidCompoundVariants, variants });

  // @ts-expect-error An invalid compound value cannot hide behind a safe union branch.
  typeTestDefiner({ className: styles, compoundVariants: unionInvalidValueCompoundVariants, variants });

  // @ts-expect-error Callable objects cannot masquerade as a className record.
  typeTestDefiner({ className: callableParts });

  // @ts-expect-error Arrays cannot masquerade as a className record.
  typeTestDefiner({ className: arrayParts });

  // @ts-expect-error Callable objects cannot masquerade as a variants record.
  typeTestDefiner({ className: styles, variants: callableVariants });

  // @ts-expect-error Callable objects cannot masquerade as a choice table.
  typeTestDefiner({ className: styles, variants: variantsWithCallableChoices });

  // @ts-expect-error Callable objects cannot masquerade as a choice target.
  typeTestDefiner({ className: styles, variants: variantsWithCallableTarget });

  // @ts-expect-error Arrays cannot masquerade as a choice target.
  typeTestDefiner({ className: styles, variants: variantsWithArrayTarget });

  // @ts-expect-error Callable objects cannot masquerade as a compound target.
  typeTestDefiner({ className: styles, compoundVariants: compoundsWithCallableTarget, variants });

  // @ts-expect-error Callable objects cannot masquerade as a compound entry.
  typeTestDefiner({ className: styles, compoundVariants: [callableCompoundEntry], variants });

  // @ts-expect-error Callable objects cannot masquerade as a complete recipe definition.
  typeTestDefiner(callableDefinition);

  // @ts-expect-error Arrays cannot masquerade as a complete recipe definition.
  typeTestDefiner(arrayDefinition);

  // @ts-expect-error Callable objects cannot masquerade as recipe props.
  recipe(callableRecipeProps);

  // @ts-expect-error Arrays cannot masquerade as recipe props.
  recipe(arrayRecipeProps);

  // @ts-expect-error Callable objects cannot masquerade as style resolver props.
  recipe().root(callablePartProps);

  // @ts-expect-error Arrays cannot masquerade as style resolver props.
  recipe().root(arrayPartProps);

  typeTestDefiner({ className: styles, compoundVariants: safeCompoundVariants, variants: safeVariants });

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

function assertClassNamesAndTargets() {
  const rootOnly = typeTestDefiner({
    className: {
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

  // @ts-expect-error Object-mode VariantProps reject primitive values.
  const rootOnlyPrimitiveProps: VariantProps<typeof rootOnly> = 42;
  void rootOnlyPrimitiveProps;

  // @ts-expect-error Object-mode VariantProps reject unknown object fields.
  const rootOnlyUnknownProps: VariantProps<typeof rootOnly> = { tone: "neutral" };
  void rootOnlyUnknownProps;

  // @ts-expect-error Recipe props do not accept caller classes.
  rootOnly({ className: "p:2" });

  // @ts-expect-error This object-mode recipe has no variant selections.
  rootOnly({ tone: undefined });

  const multiElement = typeTestDefiner({
    className: {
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
  const multiElementResult = multiElement({ tone: "accent" });

  type MultiElementResultKeys = Assert<Equal<keyof typeof multiElementResult, "root" | "icon" | "label" | "0">>;
  type MultiElementVariantKeys = Assert<Equal<keyof VariantProps<typeof multiElement>, "tone" | "compoundOnly">>;
  type MultiElementTone = Assert<Equal<VariantProps<typeof multiElement>["tone"], "neutral" | "accent" | null | undefined>>;
  void (0 as unknown as MultiElementResultKeys);
  void (0 as unknown as MultiElementVariantKeys);
  void (0 as unknown as MultiElementTone);

  multiElementResult.root({ compoundOnly: "on" });
  multiElementResult.icon({ tone: "accent", compoundOnly: "on", className: "opacity:50" });
  multiElementResult.label({ tone: null });
  multiElementResult[0]({ tone: "neutral" });

  // @ts-expect-error Recipe result mappings are readonly.
  multiElementResult.root = () => "";

  // @ts-expect-error Style resolver props reject the reserved class alias.
  multiElementResult.root({ class: "p:2" });

  // @ts-expect-error Recipe props reject unknown variants.
  multiElement({ unknown: "value" });

  // @ts-expect-error Style resolver props reject unknown variants.
  multiElementResult.icon({ unknown: "value" });

  // @ts-expect-error Standalone definitions require className.
  typeTestDefiner({});

  // @ts-expect-error Multi-element definitions require at least one named class.
  typeTestDefiner({ className: {} });

  // @ts-expect-error Choice outputs must be class-target maps, not naked classes.
  typeTestDefiner({ className: { root: "" }, variants: { tone: { neutral: "bg-color:gray-100" } } });

  // @ts-expect-error Choice outputs reject unknown class targets.
  typeTestDefiner({ className: { root: "" }, variants: { tone: { neutral: { missing: "p:2" } } } });

  // @ts-expect-error Compound outputs reject unknown class targets.
  typeTestDefiner({ className: { root: "" }, compoundVariants: [{ className: { missing: "p:2" } }] });

  // @ts-expect-error Compound conditions reject unknown variants.
  typeTestDefiner({
    className: { root: "" },
    compoundVariants: [
      {
        unknown: "value",
        className: { root: "p:2" },
      },
    ],
  });

  typeTestDefiner({
    className: { root: "" },
    variants: { tone: { neutral: {} } },
    // @ts-expect-error Compound conditions require a non-empty array when written as OR.
    compoundVariants: [{ tone: [], className: { root: "p:2" } }],
  });

  typeTestDefiner({
    className: { root: "" },
    variants: { tone: { neutral: {} } },
    // @ts-expect-error An own undefined compound condition is invalid.
    compoundVariants: [{ tone: undefined, className: { root: "p:2" } }],
  });

  // @ts-expect-error Compound className requires at least one class target.
  typeTestDefiner({ className: { root: "" }, compoundVariants: [{ className: {} }] });

  const ignoredCompoundSymbol = Symbol("ignored-compound-field");
  typeTestDefiner({
    className: { root: "" },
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
  typeTestDefiner({ className: { root: "" }, variants: { tone: {} } });
}

function assertCompoundClassKeys() {
  const sharedClassKeys = ["base", "icon"] as const;
  const local = typeTestDefiner({
    className: {
      base: "d:flex",
      icon: "inline-size:4x",
    },
    variants: {
      tone: {
        neutral: {},
        accent: {},
      },
    },
    compoundVariants: [
      {
        tone: "accent",
        classKeys: sharedClassKeys,
        className: "color:blue-700",
      },
    ],
  });

  local({ tone: "accent" }).base();
  local().icon();

  const parent = typeTestDefiner({
    className: {
      base: "d:flex",
      icon: "inline-size:4x",
    },
  });
  const inherited = typeTestDefiner({
    extend: parent,
    compoundVariants: [
      {
        classKeys: ["base", "icon"],
        className: "opacity:80",
      },
    ],
  });
  const extended = typeTestDefiner({
    extend: parent,
    className: {
      label: "font-weight:700",
    },
    compoundVariants: [
      {
        classKeys: ["base", "label"],
        className: "color:blue-700",
      },
    ],
  });

  inherited().base();
  inherited().icon();
  extended().base();
  extended().label();

  // @ts-expect-error Shared compound classKeys must name declared classes.
  typeTestDefiner({ className: { base: "", icon: "" }, compoundVariants: [{ classKeys: ["base", "missing"], className: "p:2" }] });

  // @ts-expect-error Shared compound classKeys require a non-empty tuple.
  typeTestDefiner({ className: { base: "" }, compoundVariants: [{ classKeys: [], className: "p:2" }] });

  // @ts-expect-error Shared compound classKeys must not repeat a class.
  typeTestDefiner({ className: { base: "", icon: "" }, compoundVariants: [{ classKeys: ["base", "base"], className: "p:2" }] });

  // @ts-expect-error Shared compound classKeys must be an array.
  typeTestDefiner({ className: { base: "" }, compoundVariants: [{ classKeys: "base", className: "p:2" }] });

  // @ts-expect-error Shared compound classKeys require one primitive string className.
  typeTestDefiner({ className: { base: "" }, compoundVariants: [{ classKeys: ["base"], className: ["p:2"] }] });

  // @ts-expect-error Shared compound classKeys cannot be combined with a style-target map.
  typeTestDefiner({ className: { base: "" }, compoundVariants: [{ classKeys: ["base"], className: { base: "p:2" } }] });

  // @ts-expect-error A multi-element compound without classKeys still requires a style-target map.
  typeTestDefiner({ className: { base: "" }, compoundVariants: [{ className: "p:2" }] });

  // @ts-expect-error Shared compound classKeys are only available to multi-element recipes.
  typeTestDefiner({ className: "d:flex", compoundVariants: [{ classKeys: ["base"], className: "p:2" }] });

  const optionalClassKeysCompound: { classKeys?: readonly ["base"]; className: string } = {
    className: "p:2",
  };
  // @ts-expect-error Optional classKeys cannot select a stable compound output form.
  typeTestDefiner({ className: { base: "", icon: "" }, compoundVariants: [optionalClassKeysCompound] });

  // @ts-expect-error Legacy compound parts is not a classKeys alias.
  typeTestDefiner({ className: { base: "", icon: "" }, compoundVariants: [{ parts: ["base", "icon"], className: "p:2" }] });

  const partsVariant = typeTestDefiner({
    className: { base: "", icon: "" },
    variants: {
      parts: {
        compact: {
          base: "p:1",
          icon: "p:1",
        },
      },
    },
    compoundVariants: [
      {
        parts: "compact",
        classKeys: ["base", "icon"],
        className: "p:2",
      },
    ],
  });
  partsVariant({ parts: "compact" }).base();

  const releasedVariants = typeTestDefiner({
    className: { base: "", icon: "" },
    variants: {
      styles: {
        active: {
          base: "p:1",
        },
      },
      styleKeys: {
        shared: {
          icon: "p:1",
        },
      },
    },
    compoundVariants: [
      {
        styles: "active",
        styleKeys: "shared",
        classKeys: ["base", "icon"],
        className: "p:2",
      },
    ],
  });
  releasedVariants({ styles: "active", styleKeys: "shared" }).base();

  // @ts-expect-error Legacy top-level styles is not a className alias.
  typeTestDefiner({ styles: "d:flex" });

  // @ts-expect-error Legacy styleKeys is not a broadcast selector.
  typeTestDefiner({ className: { base: "" }, compoundVariants: [{ styleKeys: ["base"], className: "p:2" }] });

  // @ts-expect-error classKeys is reserved as the shared compound target selector.
  typeTestDefiner({ className: { base: "", icon: "" }, variants: { classKeys: { compact: {} } } });
}

function assertRecipeAndPartProps() {
  const recipe = typeTestDefiner({
    className: {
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

  // @ts-expect-error Style resolver calls reject undeclared choices.
  result.root({ tone: "missing" });
}

function assertBooleanSelections() {
  const trueOnly = typeTestDefiner({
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
  const falseOnly = typeTestDefiner({
    className: {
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
  const bothSides = typeTestDefiner({
    className: {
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
  const nonBoolean = typeTestDefiner({
    className: {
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
  const canonicalNumbers = typeTestDefiner({
    className: {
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
  const nonCanonicalNumbers = typeTestDefiner({
    className: {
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
  const parent = typeTestDefiner({
    className: {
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
  const child = typeTestDefiner({
    extend: parent,
    className: {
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
  const nested = typeTestDefiner({
    extend: child,
    className: {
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

  // @ts-expect-error Extending does not add child classes to the parent result.
  parentResult.label();

  typeTestDefiner({
    // @ts-expect-error Arbitrary functions are not valid parents.
    extend: (_props?: { tone?: "neutral" }) => "not-a-recipe",
    className: {
      root: "",
    },
  });
}

function assertExtensionInferenceWithoutClassName() {
  const singleParent = typeTestDefiner({
    className: "d:inline-flex",
    variants: {
      tone: {
        neutral: "color:gray-700",
      },
    },
  });
  const singleChild = typeTestDefiner({
    extend: singleParent,
    variants: {
      tone: {
        accent: "color:blue-700",
      },
      size: {
        compact: "p:1",
      },
    },
    defaultVariants: {
      tone: "neutral",
      size: "compact",
    },
    compoundVariants: [
      {
        tone: "accent",
        size: "compact",
        className: "font-weight:700",
      },
    ],
  });
  const inheritedSingle = typeTestDefiner({
    extend: singleParent,
  });
  const explicitUndefinedClassName = {
    extend: singleParent,
    className: undefined,
  };

  // @ts-expect-error Inherited className may be omitted, but not explicitly set to undefined.
  typeTestDefiner(explicitUndefinedClassName);
  const singleResult = singleChild({
    tone: "neutral",
    size: "compact",
    className: "p:2",
  });
  const inheritedSingleResult = inheritedSingle({
    tone: "neutral",
    className: "p:3",
  });

  type SingleResult = Assert<Equal<typeof singleResult, string>>;
  type InheritedSingleResult = Assert<Equal<typeof inheritedSingleResult, string>>;
  type SingleVariantKeys = Assert<Equal<keyof VariantProps<typeof singleChild>, "tone" | "size">>;
  type SingleTone = Assert<Equal<VariantProps<typeof singleChild>["tone"], "neutral" | "accent" | null | undefined>>;
  type InheritedSingleTone = Assert<Equal<VariantProps<typeof inheritedSingle>["tone"], "neutral" | null | undefined>>;
  void (0 as unknown as SingleResult);
  void (0 as unknown as InheritedSingleResult);
  void (0 as unknown as SingleVariantKeys);
  void (0 as unknown as SingleTone);
  void (0 as unknown as InheritedSingleTone);

  const multiElementParent = typeTestDefiner({
    className: {
      control: "d:flex",
      icon: "inline-size:4x",
    },
    variants: {
      tone: {
        neutral: {
          control: "color:gray-700",
        },
      },
    },
  });
  const multiElementChild = typeTestDefiner({
    extend: multiElementParent,
    variants: {
      tone: {
        accent: {
          icon: "color:blue-700",
        },
      },
      size: {
        compact: {
          control: "p:1",
        },
      },
    },
    defaultVariants: {
      tone: "neutral",
      size: "compact",
    },
    compoundVariants: [
      {
        tone: "accent",
        size: "compact",
        className: {
          control: "font-weight:700",
          icon: "opacity:80",
        },
      },
    ],
  });
  const inheritedMultiElement = typeTestDefiner({
    extend: multiElementParent,
  });
  const variantsOnlyChild = typeTestDefiner({
    extend: multiElementParent,
    variants: {
      density: {
        comfortable: {
          control: "p:3",
        },
      },
    },
  });
  const compoundsOnlyChild = typeTestDefiner({
    extend: multiElementParent,
    compoundVariants: [
      {
        tone: "neutral",
        className: {
          icon: "opacity:80",
        },
      },
    ],
  });
  const defaultsOnlyChild = typeTestDefiner({
    extend: multiElementParent,
    defaultVariants: {
      tone: "neutral",
    },
  });
  const multiElementResult = multiElementChild({
    tone: "neutral",
    size: "compact",
  });
  const inheritedMultiElementResult = inheritedMultiElement({
    tone: "neutral",
  });

  multiElementResult.control({ tone: "accent", size: "compact" });
  multiElementResult.icon({ tone: "neutral", className: "opacity:50" });
  variantsOnlyChild({ tone: "neutral", density: "comfortable" }).control();
  compoundsOnlyChild({ tone: "neutral" }).icon();
  defaultsOnlyChild().control();

  type MultiElementResultKeys = Assert<Equal<keyof typeof multiElementResult, "control" | "icon">>;
  type InheritedMultiElementResultKeys = Assert<Equal<keyof typeof inheritedMultiElementResult, "control" | "icon">>;
  type MultiElementVariantKeys = Assert<Equal<keyof VariantProps<typeof multiElementChild>, "tone" | "size">>;
  type MultiElementTone = Assert<Equal<VariantProps<typeof multiElementChild>["tone"], "neutral" | "accent" | null | undefined>>;
  type InheritedMultiElementTone = Assert<Equal<VariantProps<typeof inheritedMultiElement>["tone"], "neutral" | null | undefined>>;
  void (0 as unknown as MultiElementResultKeys);
  void (0 as unknown as InheritedMultiElementResultKeys);
  void (0 as unknown as MultiElementVariantKeys);
  void (0 as unknown as MultiElementTone);
  void (0 as unknown as InheritedMultiElementTone);

  const standaloneWithoutClassName = {
    variants: {
      tone: {
        neutral: "color:gray-700",
      },
    },
  };

  // @ts-expect-error Standalone definitions still require className.
  typeTestDefiner(standaloneWithoutClassName);

  const otherMultiElementParent = typeTestDefiner({
    className: {
      label: "",
    },
  });
  const unionParent = Math.random() > 0.5 ? multiElementParent : otherMultiElementParent;

  // @ts-expect-error A union-valued parent must be narrowed before inheriting className.
  typeTestDefiner({ extend: unionParent });

  // @ts-expect-error Arbitrary functions remain invalid parents when className is omitted.
  typeTestDefiner({ extend: (_props?: { tone?: "neutral" }) => "not-a-recipe" });
}

function assertStableDefinitionSchemas() {
  const optionalSlots: {
    root: string;
    icon?: string;
  } = {
    root: "",
  };
  const openSlots: Record<string, string> & { root: string } = {
    root: "",
  };
  const numericOpenParts: Record<number, string> & { root: string } = {
    root: "",
  };
  const templateOpenSlots: { root: string } & { [Name: `slot-${string}`]: string } = {
    root: "",
  };
  const unionSlots = (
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
  const firstParent = typeTestDefiner({
    className: {
      root: "",
      icon: "",
    },
  });
  const secondParent = typeTestDefiner({
    className: {
      root: "",
      label: "",
    },
  });
  const unionParent = Math.random() > 0.5 ? firstParent : secondParent;
  const optionalParent = Math.random() > 0.5 ? firstParent : undefined;

  // @ts-expect-error Optional class keys can promise resolvers absent from the runtime snapshot.
  typeTestDefiner({ className: optionalSlots });

  // @ts-expect-error Open string slot indexes can promise resolvers absent from the runtime snapshot.
  typeTestDefiner({ className: openSlots });

  // @ts-expect-error Open numeric slot indexes can promise resolvers absent from the runtime snapshot.
  typeTestDefiner({ className: numericOpenParts });

  // @ts-expect-error Template slot indexes can promise resolvers absent from the runtime snapshot.
  typeTestDefiner({ className: templateOpenSlots });

  // @ts-expect-error Union-valued slot schemas do not have one stable runtime key set.
  typeTestDefiner({ className: unionSlots });

  // @ts-expect-error Optional variant keys can promise selectors absent from the runtime snapshot.
  typeTestDefiner({ className: { root: "" }, variants: optionalVariants });

  // @ts-expect-error Open variant indexes can promise selectors absent from the runtime snapshot.
  typeTestDefiner({ className: { root: "" }, variants: openVariants });

  // @ts-expect-error Open numeric variant indexes can promise selectors absent from the runtime snapshot.
  typeTestDefiner({ className: { root: "" }, variants: numericOpenVariants });

  // @ts-expect-error Template variant indexes can promise selectors absent from the runtime snapshot.
  typeTestDefiner({ className: { root: "" }, variants: templateOpenVariants });

  // @ts-expect-error Union-valued variant schemas do not have one stable runtime key set.
  typeTestDefiner({ className: { root: "" }, variants: unionVariants });

  // @ts-expect-error Optional choice keys can promise selections absent from the runtime snapshot.
  typeTestDefiner({ className: { root: "" }, variants: { tone: optionalChoices } });

  // @ts-expect-error Open choice indexes can promise selections absent from the runtime snapshot.
  typeTestDefiner({ className: { root: "" }, variants: { tone: openChoices } });

  // @ts-expect-error Open numeric choice indexes can promise selections absent from the runtime snapshot.
  typeTestDefiner({ className: { root: "" }, variants: { tone: numericOpenChoices } });

  // @ts-expect-error Template choice indexes can promise selections absent from the runtime snapshot.
  typeTestDefiner({ className: { root: "" }, variants: { tone: templateOpenChoices } });

  // @ts-expect-error Union-valued choice schemas do not have one stable runtime key set.
  typeTestDefiner({ className: { root: "" }, variants: { tone: unionChoices } });

  // @ts-expect-error A union-valued parent cannot safely promise either parent API.
  typeTestDefiner({ extend: unionParent, className: { root: "" } });

  // @ts-expect-error A conditional parent must be narrowed before extension.
  typeTestDefiner({ extend: optionalParent, className: { root: "" } });

  // @ts-expect-error Ordinary object-literal __proto__ syntax does not create an own class key.
  typeTestDefiner({ className: { root: "", __proto__: "not-an-own-slot" } });

  // @ts-expect-error Ordinary object-literal __proto__ syntax does not create an own variant key.
  typeTestDefiner({ className: { root: "" }, variants: { __proto__: { enabled: {} } } });

  // @ts-expect-error Ordinary object-literal __proto__ syntax does not create an own choice key.
  typeTestDefiner({ className: { root: "" }, variants: { state: { __proto__: { root: "" } } } });
}

function assertReservedAndUnknownFields() {
  // @ts-expect-error Part names must contain a non-whitespace character.
  typeTestDefiner({ className: { root: "", " \t": "" } });

  // @ts-expect-error Variant names must contain a non-whitespace character.
  typeTestDefiner({ className: { root: "" }, variants: { "\n": { compact: {} } } });

  // @ts-expect-error class is a reserved slot name.
  typeTestDefiner({ className: { root: "", class: "" } });

  // @ts-expect-error className is a reserved slot name.
  typeTestDefiner({ className: { root: "", className: "" } });

  // @ts-expect-error then is a reserved slot name.
  typeTestDefiner({ className: { root: "", then: "" } });

  // @ts-expect-error toJSON is a reserved slot name.
  typeTestDefiner({ className: { root: "", toJSON: "" } });

  // @ts-expect-error toString is a reserved slot name.
  typeTestDefiner({ className: { root: "", toString: "" } });

  // @ts-expect-error valueOf is a reserved slot name.
  typeTestDefiner({ className: { root: "", valueOf: "" } });

  // @ts-expect-error class is a reserved variant name.
  typeTestDefiner({ className: { root: "" }, variants: { class: { compact: {} } } });

  // @ts-expect-error className is a reserved variant name.
  typeTestDefiner({ className: { root: "" }, variants: { className: { compact: {} } } });

  // @ts-expect-error Fresh definitions reject unknown fields.
  typeTestDefiner({ className: { root: "" }, unknown: undefined });

  // @ts-expect-error anatomy is superseded and is not accepted.
  typeTestDefiner({ className: { root: "" }, anatomy: undefined });

  // @ts-expect-error slots is superseded and is not accepted.
  typeTestDefiner({ className: { root: "" }, slots: undefined });

  // @ts-expect-error compoundSlots is superseded and is not accepted.
  typeTestDefiner({ className: { root: "" }, compoundSlots: undefined });

  // @ts-expect-error base is not a recipe definition field.
  typeTestDefiner({ className: { root: "" }, base: undefined });

  // @ts-expect-error defaults is not a recipe definition field.
  typeTestDefiner({ className: { root: "" }, defaults: undefined });
}

function assertOpaqueVariantProps() {
  const plainStringFunction = (_props?: { tone?: "neutral" }) => "classes";
  const lookalikeResultFunction = (_props?: { tone?: "neutral" }) => ({
    root: (_slotProps?: { tone?: "neutral"; className?: string }) => "classes",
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

  typeTestDefiner({
    // @ts-expect-error A function that copies the legacy carrier signature is not an extendable recipe.
    extend: forgedCarrierFunction,
    className: {
      root: "",
    },
  });
}

function assertSymbolKeysAreExcluded() {
  const slotSymbol = Symbol("slot");
  const variantSymbol = Symbol("variant");
  const choiceSymbol = Symbol("choice");
  const targetSymbol = Symbol("target");
  const defaultSymbol = Symbol("default");
  const recipe = typeTestDefiner({
    className: {
      root: "",
      [slotSymbol]: "",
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
void assertClassNamesAndTargets;
void assertCompoundClassKeys;
void assertRecipeAndPartProps;
void assertBooleanSelections;
void assertNumericAndEmptySelections;
void assertExtensionInference;
void assertExtensionInferenceWithoutClassName;
void assertStableDefinitionSchemas;
void assertReservedAndUnknownFields;
void assertOpaqueVariantProps;
void assertClassNameModes;
void assertSymbolKeysAreExcluded;
