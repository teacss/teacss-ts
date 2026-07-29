// concept/classes - guide and interactive examples for TeaCSS class composition.

import { useState } from "react";
import { cn, defineRecipe } from "teacss";
import { GuideCode, GuideHeader, GuideLead, GuideNote, GuidePage, GuideParagraph, GuideStep, GuideStrong, GuideSummary, GuideW3cLink } from "../_shared/GuideDocs";

type CnDemoOptions = {
  active: boolean;
  compact: boolean;
  className?: string;
};

const baseButtonClassName = "box-sizing:border-box d:inline-flex align-items:center justify-content:center gap:2x min-h:[40px] p-y:2x p-x:3x border-width:1 border-style:solid border-color:gray-300 radius:2x bg-color:gray-100 text-color:gray-900 font-family:inherit font-size:[13px] font-weight:7x";

export function cnDemoClassName({ active, compact, className }: CnDemoOptions): string {
  return cn(
    baseButtonClassName,
    [compact && "gap:1x p-x:2x"],
    {
      "border-color:teal-700": active,
      "bg-color:teal-700": active,
      "text-color:white": active,
    },
    className,
  );
}

const statusRecipe = defineRecipe({
  parts: {
    root: "d:inline-flex align-items:center gap:1x p-y:1x p-x:2x radius:full bg-color:teal-100 text-color:teal-900 font-size:[12px] font-weight:7x",
  },
});

const noticeRecipe = defineRecipe({
  parts: {
    root: "box-sizing:border-box d:grid grid-columns:[auto_minmax(0,1fr)] align-items:start gap:3x p:4 border-width:1 border-style:solid radius:2x",
    icon: "d:grid place-items:center w:[36px] h:[36px] radius:full font-size:[15px] font-weight:7x",
    content: "d:grid gap:1x min-w:0",
    title: "m:0 font-size:[14px] font-weight:7x",
    message: "m:0 font-size:[12.5px] line-height:[1.5]",
  },
  variants: {
    tone: {
      neutral: {
        root: "border-color:gray-300",
        icon: "bg-color:gray-100 text-color:gray-800",
        title: "text-color:gray-900",
        message: "text-color:gray-700",
      },
      success: {
        root: "border-color:green-500",
        icon: "bg-color:green-100 text-color:green-800",
        title: "text-color:green-800",
        message: "text-color:green-700",
      },
    },
    density: {
      comfortable: {
        root: "p:4",
        icon: "w:[36px] h:[36px]",
        content: "gap:1x",
      },
      compact: {
        root: "p:2",
        icon: "w:[30px] h:[30px]",
        content: "gap:0",
      },
    },
  },
  defaultVariants: {
    tone: "neutral",
    density: "comfortable",
  },
  compoundVariants: [
    {
      tone: "success",
      density: "compact",
      className: {
        root: "bg-color:green-100",
        title: "text-color:green-900",
      },
    },
  ],
});

const actionRecipe = defineRecipe({
  parts: {
    root: "appearance:none d:inline-flex align-items:center justify-content:center gap:2x min-h:[38px] p-y:2x p-x:3x border-width:1 border-style:solid border-color:gray-300 radius:2x bg-color:gray-100 text-color:gray-900 font-family:inherit font-size:[13px] cursor:pointer",
    indicator: "d:block w:2x h:2x radius:full bg-color:gray-500",
  },
  variants: {
    tone: {
      neutral: {
        root: "border-color:gray-300 bg-color:gray-100 text-color:gray-900",
        indicator: "bg-color:gray-500",
      },
      accent: {
        root: "border-color:teal-700 bg-color:teal-700 text-color:white",
        indicator: "bg-color:white",
      },
    },
  },
  defaultVariants: {
    tone: "neutral",
  },
});

const featuredActionRecipe = defineRecipe({
  extend: actionRecipe,
  parts: {
    root: "font-weight:7x",
  },
  variants: {
    size: {
      regular: {
        root: "font-size:[13px]",
      },
      large: {
        root: "p-y:3x p-x:4x font-size:[15px]",
        indicator: "w:3x h:3x",
      },
    },
  },
  defaultVariants: {
    size: "large",
  },
});

const classesSummary = [
  { label: "Import", value: "teacss", copy: "Use the merger bound to standard and icon vocabularies." },
  { label: "Inputs", value: "class values", copy: "Strings, nested arrays, objects, and falsy branches." },
  { label: "Resolution", value: "semantic", copy: "Conditions, importance, and declaration footprints decide conflicts." },
  { label: "Output", value: "string", copy: "Assign the surviving tokens to className." },
] as const;

const recipeSummary = [
  { label: "Definition", value: "parts.root", copy: "Every recipe owns a root and may add named parts." },
  { label: "Selections", value: "variants", copy: "Calls capture typed choices, defaults, and compounds." },
  { label: "Result", value: "part resolvers", copy: "Each part resolves independently to one class string." },
  { label: "Caller classes", value: "className", copy: "Append them at the selected part resolver." },
] as const;

const basicCnExample = `import { cn } from "teacss";

cn("d:flex p:2", "p:4");
// "d:flex p:4"`;

const conditionalCnExample = `const className = cn(
  "d:inline-flex gap:2x p-x:3x",
  [compact && "gap:1x p-x:2x"],
  {
    "bg-color:teal-700": active,
    "text-color:white": active,
  },
  callerClassName,
);`;

const conflictCnExample = `cn("p:2@hover", "p:4");
// "p:2@hover p:4"

cn("p:2@hover", "p:4@hover");
// "p:4@hover"

cn("p:2", "p-x:4!");
// "p:2 p-x:4!"

cn("icon:carbon-sun", "icon:carbon-moon");
// "icon:carbon-moon"`;

const componentCnExample = `function Button({
  active,
  className,
}: {
  active?: boolean;
  className?: string;
}) {
  return (
    <button
      className={cn(
        "d:inline-flex p:2",
        active && "bg-color:teal-700 text-color:white",
        className,
      )}
    />
  );
}

cn("p:4", "p:invalid");
// "p:invalid"`;

const demoCardClassName = "box-sizing:border-box d:grid gap:3x min-w:0 p:4 border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)] radius:2x bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]";
const controlRowClassName = "m:0 p:0 d:flex flex-wrap:wrap gap:2x border-width:0";
const controlButtonClassName =
  "appearance:none min-h:[34px] p-y:1x p-x:3x border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_20%,transparent)] radius:2x bg-color:[color-mix(in_oklab,currentColor_4%,transparent)] text-color:inherit font-family:inherit font-size:[12px] font-weight:7x cursor:pointer outline-offset:3";
const selectedControlClassName = "border-color:teal-700 bg-color:teal-700 text-color:white";
const outputClassName = "m:0 p:3x overflow-wrap:anywhere border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_10%,transparent)] bg-color:[color-mix(in_oklab,currentColor_5%,transparent)] font-family:mono font-size:[11px] line-height:[1.5]";
const apiSectionTitleClassName = "m-t:5x m-x:0 m-b:0 p-b:2x border-b-width:1 border-b-style:solid border-b-color:[color-mix(in_oklab,currentColor_18%,transparent)] font-size:[20px] font-weight:7x line-height:[1.3]";
const exampleGridClassName = "d:grid grid-columns:[repeat(2,minmax(0,1fr))] grid-columns:[minmax(0,1fr)]@max-[760px] gap:3x";
const exampleCardClassName = "box-sizing:border-box d:grid align-content:start gap:3x min-w:0 p:4 border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)] radius:2x bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]";
const exampleLabelClassName = "m:0 font-family:mono font-size:[11px] font-weight:7x text-color:$teacss-accent";
const exampleNoteClassName = "m:0 font-size:[12px] line-height:[1.5] text-color:[color-mix(in_oklab,currentColor_60%,transparent)]";

const rootRecipeExample = `import { defineRecipe } from "teacss";

const badge = defineRecipe({
  parts: {
    root: "d:inline-flex radius:full p-x:2x",
  },
});

badge().root();`;

const definitionExample = `const notice = defineRecipe({
  parts: {
    root: "d:grid gap:3x p:4",
    icon: "w:4x h:4x",
    title: "font-weight:7x",
  },
  variants: {
    tone: {
      neutral: { root: "border-color:gray-300" },
      success: { root: "border-color:green-500" },
    },
    compact: {
      true: { root: "p:2" },
    },
  },
  defaultVariants: {
    tone: "neutral",
    compact: false,
  },
  compoundVariants: [{
    tone: "success",
    compact: true,
    className: { root: "bg-color:green-100" },
  }],
});`;

const resolverExample = `const styles = notice({
  tone: "success",
  compact: false,
});

styles.root({
  compact: true,
  className: "p:3",
});

styles.icon(); // keeps the captured compact: false selection`;

const componentPropsExample = `import {
  type ClassProp,
  type VariantProps,
} from "teacss";

type NoticeProps =
  VariantProps<typeof notice> & ClassProp;

function noticeClassName({
  className,
  ...variants
}: NoticeProps) {
  return notice(variants).root({ className });
}`;

const extensionExample = `const featuredAction = defineRecipe({
  extend: action,
  parts: {
    root: "font-weight:7x",
  },
  variants: {
    size: {
      large: { root: "p-y:3x p-x:4x" },
    },
  },
});`;

const recipeEntryExample = `// Normal applications: conflicts resolve with the official cn.
import { defineRecipe } from "teacss";

// custom-integration.ts
import { createDefiner, createMerger } from "@teacss/classes";

const merge = createMerger({ conflicts, plugins });
export const defineRecipe = createDefiner({ merge });`;

export function Classes() {
  const [active, setActive] = useState(false);
  const [compact, setCompact] = useState(false);
  const previewClassName = cnDemoClassName({
    active,
    compact,
    className: "p-x:4x",
  });
  const status = statusRecipe();
  const notice = noticeRecipe({
    tone: "success",
    density: "comfortable",
  });
  const featuredAction = featuredActionRecipe({
    tone: "accent",
  });

  return (
    <GuidePage>
      <GuideHeader eyebrow="concept / classes" title="classes">
        <GuideLead>
          <GuideStrong>cn</GuideStrong> merges conditional TeaCSS class values, while <GuideStrong>defineRecipe</GuideStrong> turns typed component choices into part-specific class strings. Both APIs return ordinary values for the{" "}
          <GuideW3cLink href="https://www.w3.org/TR/selectors-4/#class-html">class selector</GuideW3cLink>, and the normal <GuideStrong>teacss</GuideStrong> entry resolves conflicts with the standard and official icon vocabularies.
        </GuideLead>
      </GuideHeader>

      <h2 className={apiSectionTitleClassName}>Part 1 · cn</h2>
      <GuideSummary ariaLabel="cn API overview" items={classesSummary} />

      <GuideStep n={1} title="Import the official merger" first>
        <GuideParagraph>Pass class values in source order. Surviving tokens keep that order, while a later token replaces an earlier token when their semantic footprints conflict under the same conditions.</GuideParagraph>
        <GuideCode language="ts">{basicCnExample}</GuideCode>
      </GuideStep>

      <GuideStep n={2} title="Compose conditional inputs">
        <GuideParagraph>
          Use strings for fixed classes, nested arrays for grouped inputs, and objects whose truthy values include their keys. Put a caller's <code>className</code> last when it should have the final override opportunity.
        </GuideParagraph>
        <GuideCode language="ts">{conditionalCnExample}</GuideCode>
        <div className={demoCardClassName}>
          <fieldset className={controlRowClassName} aria-label="Class composition choices">
            <button type="button" aria-pressed={active} className={cn(controlButtonClassName, active && selectedControlClassName)} onClick={() => setActive((value) => !value)}>
              Active
            </button>
            <button type="button" aria-pressed={compact} className={cn(controlButtonClassName, compact && selectedControlClassName)} onClick={() => setCompact((value) => !value)}>
              Compact
            </button>
          </fieldset>
          <div className={previewClassName} data-cn-example="interactive">
            Composed class preview
          </div>
          <p className={outputClassName} aria-live="polite">
            <code data-cn-output="">{previewClassName}</code>
          </p>
        </div>
      </GuideStep>

      <GuideStep n={3} title="Keep condition sequences separate">
        <GuideParagraph>
          Unconditioned and conditioned tokens can coexist. Tokens compete only when their ordered condition sequence and declaration footprints overlap. A partial important override keeps the declarations that survive from a broader token, and the same official merger also owns the canonical icon family.
        </GuideParagraph>
        <GuideCode language="ts">{conflictCnExample}</GuideCode>
      </GuideStep>

      <GuideStep n={4} title="Keep candidates static and append callers">
        <GuideParagraph>Write every possible utility as a static literal so source scanning can discover it. Conditional selection belongs around complete literals, and component callers normally supply their override last.</GuideParagraph>
        <GuideCode language="ts">{componentCnExample}</GuideCode>
        <GuideNote>
          <code>cn</code> merges class syntax; it does not generate CSS or validate utility values. A structurally recognized later token such as <code>p:invalid</code> can therefore win even when it emits no CSS.
        </GuideNote>
      </GuideStep>

      <h2 className={apiSectionTitleClassName}>Part 2 · defineRecipe</h2>
      <GuideParagraph>
        In TeaCSS, <GuideStrong>recipe</GuideStrong> means only the typed runtime class composition created by <GuideStrong>defineRecipe</GuideStrong>. Core and preset rules remain utilities.
      </GuideParagraph>
      <GuideSummary ariaLabel="defineRecipe API overview" items={recipeSummary} />

      <GuideStep n={5} title="Define an explicit root">
        <GuideParagraph>
          Every definition declares <code>parts.root</code>. Add named parts only when a component needs independently resolved class strings.
        </GuideParagraph>
        <GuideCode language="ts">{rootRecipeExample}</GuideCode>
        <div className={exampleCardClassName}>
          <p className={exampleLabelClassName}>Root-only recipe</p>
          <div>
            <span className={status.root()} data-recipe-example="root-only">
              Ready to ship
            </span>
          </div>
        </div>
      </GuideStep>

      <GuideStep n={6} title="Add variants, defaults, and compounds">
        <GuideParagraph>
          Variant choices target part maps. Defaults fill omitted selections, while each compound contributes its <code>className</code> part map only when every declared condition matches.
        </GuideParagraph>
        <GuideCode language="ts">{definitionExample}</GuideCode>
        <GuideNote>
          A one-sided <code>true</code> choice remains boolean-capable: boolean <code>false</code> is a branchless state, while the undeclared string <code>"false"</code> is not an alias.
        </GuideNote>
      </GuideStep>

      <GuideStep n={7} title="Resolve shared and part-local selections">
        <GuideParagraph>
          A recipe call captures shared selections and returns one resolver per part. A resolver may adjust only its own selection and append caller <code>className</code> without changing a sibling.
        </GuideParagraph>
        <GuideCode language="ts">{resolverExample}</GuideCode>
        <div className={exampleGridClassName}>
          <div className={exampleCardClassName}>
            <p className={exampleLabelClassName}>Captured selections</p>
            <article className={notice.root()} data-recipe-example="multi-root">
              <span className={notice.icon()} data-recipe-example="multi-icon" aria-hidden="true">
                ✓
              </span>
              <div className={notice.content()}>
                <h3 className={notice.title()}>Backup complete</h3>
                <p className={notice.message()}>Every part resolves from the same comfortable success state.</p>
              </div>
            </article>
          </div>

          <div className={exampleCardClassName}>
            <p className={exampleLabelClassName}>Local root selection</p>
            <article className={notice.root({ density: "compact", className: "p:3" })} data-recipe-example="local-root">
              <span className={notice.icon()} aria-hidden="true">
                ✓
              </span>
              <div className={notice.content()}>
                <h3 className={notice.title()} data-recipe-example="local-sibling-title">
                  Backup complete
                </h3>
                <p className={notice.message()}>The root enters the compact compound and its caller spacing wins; this title keeps the captured selection.</p>
              </div>
            </article>
          </div>
        </div>
      </GuideStep>

      <GuideStep n={8} title="Type the component boundary">
        <GuideParagraph>
          <code>VariantProps</code> extracts the recipe selections. Combine it with <code>ClassProp</code>, remove <code>className</code> before the recipe call, and pass that value to the selected part resolver.
        </GuideParagraph>
        <GuideCode language="ts">{componentPropsExample}</GuideCode>
        <GuideNote>
          Recipe calls accept selections only. Caller classes belong to a part resolver, and <code>class</code> is never a supported alias. Keep responsive and state behavior in static values such as <code>p:4@md</code>.
        </GuideNote>
      </GuideStep>

      <GuideStep n={9} title="Extend through the owning definer">
        <GuideParagraph>A child keeps the parent parts, variants, defaults, and compounds, then adds its own definition. Extension succeeds only when the parent came from the exact same definer.</GuideParagraph>
        <GuideCode language="ts">{extensionExample}</GuideCode>
        <div className={exampleCardClassName}>
          <p className={exampleLabelClassName}>Extended action</p>
          <div>
            <button type="button" className={featuredAction.root()} data-recipe-example="extended-root">
              <span className={featuredAction.indicator()} data-recipe-example="extended-indicator" aria-hidden="true" />
              Publish changes
            </button>
          </div>
          <p className={exampleNoteClassName}>The inherited accent tone and child large size resolve through one official merger.</p>
        </div>
        <GuideCode language="ts">{recipeEntryExample}</GuideCode>
        <GuideNote>
          Use <code>teacss#defineRecipe</code> in normal applications. <code>@teacss/classes</code> exports <code>createDefiner</code>, not a pre-bound <code>defineRecipe</code>; every integration owns the definer created with its merger.
        </GuideNote>
      </GuideStep>
    </GuidePage>
  );
}
