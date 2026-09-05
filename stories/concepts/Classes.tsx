// concepts/classes - guide and interactive examples for TeaCSS class composition.

import { GuideCode, GuideHeader, GuideLead, GuideNote, GuidePage, GuideParagraph, GuideStep, GuideStrong, GuideSummary, GuideW3cLink } from "@teacss/storybooks/standard/GuideDocs";
import { useState } from "react";
import { cn, recipe } from "teacss";

type CnDemoOptions = {
  active: boolean;
  compact: boolean;
  className?: string;
};

const baseButtonClassName = "box-sizing:border-box d:inline-flex align-items:center justify-content:center gap:2x min-h:[40px] p-y:2x p-x:3x border-width:1 border-style:solid border-color:gray-300 rd:2x bg-color:gray-100 text-color:gray-900 font-family:inherit font-size:[13px] font-weight:7x";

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

const statusRecipe = recipe({
  className: "d:inline-flex align-items:center gap:1x p-y:1x p-x:2x rd:9999px font-size:[12px]",
  variants: {
    tone: {
      ready: "bg-color:teal-100 text-color:teal-900",
      queued: "bg-color:gray-100 text-color:gray-700",
    },
  },
  defaultVariants: {
    tone: "ready",
  },
  compoundVariants: [
    {
      tone: "ready",
      className: "font-weight:7x",
    },
  ],
});

const noticeRecipe = recipe({
  className: {
    frame: "box-sizing:border-box d:grid grid-columns:[auto_minmax(0,1fr)] align-items:start gap:3x p:4 border-width:1 border-style:solid rd:2x",
    icon: "d:grid place-items:center w:[36px] h:[36px] rd:9999px font-size:[15px] font-weight:7x",
    content: "d:grid gap:1x min-w:0",
    title: "m:0 font-size:[14px] font-weight:7x",
    message: "m:0 font-size:[12.5px] line-height:[1.5]",
  },
  variants: {
    tone: {
      neutral: {
        frame: "border-color:gray-300",
        icon: "bg-color:gray-100 text-color:gray-800",
        title: "text-color:gray-900",
        message: "text-color:gray-700",
      },
      success: {
        frame: "border-color:green-500",
        icon: "bg-color:green-100 text-color:green-800",
        title: "text-color:green-800",
        message: "text-color:green-700",
      },
    },
    density: {
      comfortable: {
        frame: "p:4",
        icon: "w:[36px] h:[36px]",
        content: "gap:1x",
      },
      compact: {
        frame: "p:2",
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
        frame: "bg-color:green-100",
        title: "text-color:green-900",
      },
    },
    {
      tone: "success",
      classKeys: ["title", "message"],
      className: "letter-spacing:[0]",
    },
  ],
});

const actionRecipe = recipe({
  className: {
    button: "appearance:none d:inline-flex align-items:center justify-content:center gap:2x min-h:[38px] p-y:2x p-x:3x border-width:1 border-style:solid border-color:gray-300 rd:2x bg-color:gray-100 text-color:gray-900 font-family:inherit font-size:[13px] cursor:pointer",
    indicator: "d:block w:2x h:2x rd:9999px bg-color:gray-500",
  },
  variants: {
    tone: {
      neutral: {
        button: "border-color:gray-300 bg-color:gray-100 text-color:gray-900",
        indicator: "bg-color:gray-500",
      },
      accent: {
        button: "border-color:teal-700 bg-color:teal-700 text-color:white",
        indicator: "bg-color:white",
      },
    },
  },
  defaultVariants: {
    tone: "neutral",
  },
});

const featuredActionRecipe = recipe({
  extend: actionRecipe,
  variants: {
    size: {
      regular: {
        button: "font-size:[13px]",
      },
      large: {
        button: "p-y:3x p-x:4x font-size:[15px]",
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
  { label: "Definition", value: "className", copy: "Root definitions select a string or object mode; children may inherit it." },
  { label: "Selections", value: "variants", copy: "Calls capture typed choices, defaults, and compounds." },
  { label: "Result", value: "string or resolvers", copy: "Single-element calls return a string; multi-element calls return named resolvers." },
  { label: "Caller classes", value: "className", copy: "Pass them to a single call or one named resolver." },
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

cn("icon:lucide-sun", "icon:lucide-moon");
// "icon:lucide-moon"`;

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

const demoCardClassName = "box-sizing:border-box d:grid gap:3x min-w:0 p:4 border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)] rd:2x bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]";
const controlRowClassName = "m:0 p:0 d:flex flex-wrap:wrap gap:2x border-width:0";
const controlButtonClassName =
  "appearance:none min-h:[34px] p-y:1x p-x:3x border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_20%,transparent)] rd:2x bg-color:[color-mix(in_oklab,currentColor_4%,transparent)] text-color:inherit font-family:inherit font-size:[12px] font-weight:7x cursor:pointer outline-offset:3";
const selectedControlClassName = "border-color:teal-700 bg-color:teal-700 text-color:white";
const outputClassName = "m:0 p:3x overflow-wrap:anywhere border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_10%,transparent)] bg-color:[color-mix(in_oklab,currentColor_5%,transparent)] font-family:mono font-size:[11px] line-height:[1.5]";
const apiSectionTitleClassName = "m-t:5x m-x:0 m-b:0 p-b:2x border-b-width:1 border-b-style:solid border-b-color:[color-mix(in_oklab,currentColor_18%,transparent)] font-size:[20px] font-weight:7x line-height:[1.3]";
const exampleGridClassName = "d:grid grid-columns:[repeat(2,minmax(0,1fr))] grid-columns:[minmax(0,1fr)]@max-[760px] gap:3x";
const exampleCardClassName = "box-sizing:border-box d:grid align-content:start gap:3x min-w:0 p:4 border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)] rd:2x bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]";
const exampleLabelClassName = "m:0 font-family:mono font-size:[11px] font-weight:7x text-color:$teacss-accent";
const exampleNoteClassName = "m:0 font-size:[12px] line-height:[1.5] text-color:[color-mix(in_oklab,currentColor_60%,transparent)]";

const singleRecipeExample = `import { recipe } from "teacss";

const badge = recipe({
  className: "d:inline-flex rd:9999px p-x:2x",
  variants: {
    tone: {
      ready: "bg-color:teal-100 text-color:teal-900",
      queued: "bg-color:gray-100 text-color:gray-700",
    },
  },
  compoundVariants: [{
    tone: "ready",
    className: "font-weight:7x",
  }],
});

badge({
  tone: "ready",
  className: "p-x:3x",
});`;

const definitionExample = `const notice = recipe({
  className: {
    frame: "d:grid gap:3x p:4",
    icon: "w:4x h:4x",
    title: "font-weight:7x",
    message: "line-height:[1.5]",
  },
  variants: {
    tone: {
      neutral: { frame: "border-color:gray-300" },
      success: { frame: "border-color:green-500" },
    },
    compact: {
      true: { frame: "p:2" },
    },
  },
  defaultVariants: {
    tone: "neutral",
    compact: false,
  },
  compoundVariants: [
    {
      tone: "success",
      compact: true,
      className: { frame: "bg-color:green-100" },
    },
    {
      tone: "success",
      classKeys: ["title", "message"],
      className: "letter-spacing:[0]",
    },
  ],
});`;

const resolverExample = `const noticeClasses = notice({
  tone: "success",
  compact: false,
});

noticeClasses.frame({
  compact: true,
  className: "p:3",
});

noticeClasses.icon(); // keeps the captured compact: false selection`;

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
  return notice(variants).frame({ className });
}`;

const extensionExample = `const featuredBadge = recipe({
  extend: badge,
  className: "outline-width:2",
});

const featuredAction = recipe({
  extend: action,
  variants: {
    size: {
      large: { button: "p-y:3x p-x:4x" },
    },
  },
});`;

const recipeEntryExample = `// Normal applications: conflicts resolve with the official cn.
import { recipe } from "teacss";

// custom-integration.ts
import { createDefiner, createMerger } from "@teacss/classes";

const merge = createMerger({ conflicts, plugins });
export const recipe = createDefiner({ merge });`;

export function Classes() {
  const [active, setActive] = useState(false);
  const [compact, setCompact] = useState(false);
  const previewClassName = cnDemoClassName({
    active,
    compact,
    className: "p-x:4x",
  });
  const status = statusRecipe({
    tone: "ready",
    className: "p-x:3x",
  });
  const notice = noticeRecipe({
    tone: "success",
    density: "comfortable",
  });
  const featuredAction = featuredActionRecipe({
    tone: "accent",
  });

  return (
    <GuidePage>
      <GuideHeader eyebrow="concepts / classes" title="classes">
        <GuideLead>
          <GuideStrong>cn</GuideStrong> merges conditional TeaCSS class values, while <GuideStrong>recipe</GuideStrong> turns typed component choices into one class string or a named resolver set. Both APIs return ordinary values for the{" "}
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

      <h2 className={apiSectionTitleClassName}>Part 2 · recipe</h2>
      <GuideParagraph>
        In TeaCSS, <GuideStrong>recipe</GuideStrong> refers only to typed runtime class composition created with the <GuideStrong>recipe</GuideStrong> helper. Core and preset rules remain utilities.
      </GuideParagraph>
      <GuideSummary ariaLabel="recipe API overview" items={recipeSummary} />

      <GuideStep n={5} title="Choose a className mode">
        <GuideParagraph>
          Use a class string in <code>className</code> for one element, or a non-empty object for multiple named elements. Every object key is ordinary; no special <code>root</code> key is required.
        </GuideParagraph>
        <GuideCode language="ts">{singleRecipeExample}</GuideCode>
        <div className={exampleCardClassName}>
          <p className={exampleLabelClassName}>Single-element recipe</p>
          <div>
            <span className={status} data-recipe-example="single">
              Ready to ship
            </span>
          </div>
        </div>
      </GuideStep>

      <GuideStep n={6} title="Add variants, defaults, and compounds">
        <GuideParagraph>
          Single-element variant choices and compound <code>className</code> values are strings. Multi-element variant choices are class target maps. A compound may use the same map form for precise per-element classes, or use <code>classKeys</code> with one string <code>className</code> to broadcast that class to
          several named elements. This nested <code>classKeys</code> selector is not a top-level alias for <code>className</code>, and <code>classKeys</code> cannot be a variant name. The names <code>parts</code>, <code>styles</code>, and <code>styleKeys</code> remain available as ordinary variant names. Defaults fill
          omitted selections.
        </GuideParagraph>
        <GuideCode language="ts">{definitionExample}</GuideCode>
        <GuideNote>
          A one-sided <code>true</code> choice remains boolean-capable: boolean <code>false</code> is a branchless state, while the undeclared string <code>"false"</code> is not an alias.
        </GuideNote>
      </GuideStep>

      <GuideStep n={7} title="Resolve shared and element-local selections">
        <GuideParagraph>
          A multi-element recipe call captures shared selections and returns one named resolver for every object-form <code>className</code> key. A resolver may adjust only its own selection and append caller <code>className</code> without changing a sibling.
        </GuideParagraph>
        <GuideCode language="ts">{resolverExample}</GuideCode>
        <div className={exampleGridClassName}>
          <div className={exampleCardClassName}>
            <p className={exampleLabelClassName}>Captured selections</p>
            <article className={notice.frame()} data-recipe-example="multi-frame">
              <span className={notice.icon()} data-recipe-example="multi-icon" aria-hidden="true">
                ✓
              </span>
              <div className={notice.content()}>
                <h3 className={notice.title()} data-recipe-example="multi-title">
                  Backup complete
                </h3>
                <p className={notice.message()} data-recipe-example="multi-message">
                  Every named resolver uses the same comfortable success state.
                </p>
              </div>
            </article>
          </div>

          <div className={exampleCardClassName}>
            <p className={exampleLabelClassName}>Local frame selection</p>
            <article className={notice.frame({ density: "compact", className: "p:3" })} data-recipe-example="local-frame">
              <span className={notice.icon()} aria-hidden="true">
                ✓
              </span>
              <div className={notice.content()}>
                <h3 className={notice.title()} data-recipe-example="local-sibling-title">
                  Backup complete
                </h3>
                <p className={notice.message()}>The frame enters the compact compound and its caller spacing wins; this title keeps the captured selection.</p>
              </div>
            </article>
          </div>
        </div>
      </GuideStep>

      <GuideStep n={8} title="Type the component boundary">
        <GuideParagraph>
          <code>VariantProps</code> extracts recipe selections, and <code>ClassProp</code> supplies caller classes. A single-element recipe accepts both in its call. For a multi-element recipe, remove <code>className</code> before the recipe call and pass it to the selected resolver.
        </GuideParagraph>
        <GuideCode language="ts">{componentPropsExample}</GuideCode>
        <GuideNote>
          Multi-element recipe calls accept shared selections only, while each named resolver accepts local selections and <code>className</code>. Single-element recipe calls accept <code>className</code> directly. <code>class</code> is never a supported alias. Keep responsive and state behavior in static values such
          as <code>p:4@md</code>.
        </GuideNote>
      </GuideStep>

      <GuideStep n={9} title="Extend without repeating className">
        <GuideParagraph>
          A child keeps the parent classes, variants, defaults, and compounds, then adds its own definition. Omit <code>className</code> to inherit the parent's string or object mode and existing named classes. When a child declares <code>className</code>, it must keep that same mode; an object child may add more
          names. Extension succeeds only when the parent came from the exact same definer.
        </GuideParagraph>
        <GuideCode language="ts">{extensionExample}</GuideCode>
        <div className={exampleCardClassName}>
          <p className={exampleLabelClassName}>Extended action</p>
          <div>
            <button type="button" className={featuredAction.button()} data-recipe-example="extended-button">
              <span className={featuredAction.indicator()} data-recipe-example="extended-indicator" aria-hidden="true" />
              Publish changes
            </button>
          </div>
          <p className={exampleNoteClassName}>The inherited accent tone and child large size resolve through one official merger.</p>
        </div>
        <GuideCode language="ts">{recipeEntryExample}</GuideCode>
        <GuideNote>
          Use <code>teacss#recipe</code> in normal applications. <code>@teacss/classes</code> exports <code>createDefiner</code> and no pre-bound definer; every integration owns the definer created with its merger.
        </GuideNote>
      </GuideStep>
    </GuidePage>
  );
}
