// concepts/classes - guide and interactive examples for TeaCSS class composition.

import { cn, recipe } from "@teacss/classes";
import { type LearningArgs, type LearningDefinition, LearningSession, LearningWorkbench, useLearning } from "@teacss/storybooks/learning";
import { GuideCode, GuideHeader, GuideLead, GuideNote, GuidePage, GuideParagraph, GuideStep, GuideStrong, GuideSummary, GuideW3cLink } from "@teacss/storybooks/standard/GuideDocs";
import rules from "./classes.rules.generated.json";

type CnDemoOptions = {
  active: boolean;
  compact: boolean;
  className?: string;
};

const baseButtonClassName = "box-sizing:border-box d:inline-flex align-items:center justify-content:center gap:2x min-h:[40px] p-y:2x p-x:3x border-width:1 border-style:solid border-color:neutral-300 rd:2x bg-color:neutral-100 text-color:neutral-900 font-family:inherit font-size:[13px] font-weight:7x";

export function cnDemoClassName({ active, compact, className }: CnDemoOptions): string {
  return cn(
    baseButtonClassName,
    [compact && "gap:1x p-x:2x"],
    {
      "border-color:primary-900": active,
      "bg-color:primary-900": active,
      "text-color:primary-100": active,
    },
    className,
  );
}

const statusRecipe = recipe({
  defaults: "d:inline-flex align-items:center gap:1x p-y:1x p-x:2x rd:9999px font-size:[12px]",
  variants: {
    tone: {
      ready: "bg-color:primary-200 text-color:primary-950",
      queued: "bg-color:neutral-100 text-color:neutral-900",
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
  defaults: {
    frame: "box-sizing:border-box d:grid grid-columns:[auto_minmax(0,1fr)] align-items:start gap:3x p:4 border-width:1 border-style:solid rd:2x",
    icon: "d:grid place-items:center w:[36px] h:[36px] rd:9999px font-size:[15px] font-weight:7x",
    content: "d:grid gap:1x min-w:0",
    title: "m:0 font-size:[14px] font-weight:7x",
    message: "m:0 font-size:[12.5px] line-height:[1.5]",
  },
  variants: {
    tone: {
      neutral: {
        frame: "border-color:neutral-300",
        icon: "bg-color:neutral-100 text-color:neutral-900",
        title: "text-color:neutral-900",
        message: "text-color:neutral-900",
      },
      success: {
        frame: "border-color:success-500",
        icon: "bg-color:success-200 text-color:success-950",
        title: "text-color:success-950",
        message: "text-color:success-900",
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
        frame: "bg-color:success-200",
        title: "text-color:success-900",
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
  defaults: {
    button: "appearance:none d:inline-flex align-items:center justify-content:center gap:2x min-h:[38px] p-y:2x p-x:3x border-width:1 border-style:solid border-color:neutral-300 rd:2x bg-color:neutral-100 text-color:neutral-900 font-family:inherit font-size:[13px] cursor:pointer",
    indicator: "d:block w:2x h:2x rd:9999px bg-color:neutral-500",
  },
  variants: {
    tone: {
      neutral: {
        button: "border-color:neutral-300 bg-color:neutral-100 text-color:neutral-900",
        indicator: "bg-color:neutral-500",
      },
      accent: {
        button: "border-color:primary-900 bg-color:primary-900 text-color:primary-100",
        indicator: "bg-color:neutral-100",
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
  { label: "Import", value: "@teacss/classes", copy: "Use the fixed Standard and Icons merger." },
  { label: "Inputs", value: "class values", copy: "Strings, nested arrays, objects, and falsy branches." },
  { label: "Resolution", value: "semantic", copy: "Conditions, importance, and declaration footprints decide conflicts." },
  { label: "Output", value: "string", copy: "Assign the surviving tokens to className." },
] as const;

const recipeSummary = [
  { label: "Base styles", value: "defaults", copy: "A string styles one element; an object supplies named elements' base styles." },
  { label: "Conditional styles", value: "variants", copy: "Selected conditions add styles; defaultVariants sets the initial selections." },
  { label: "Result", value: "string or resolvers", copy: "Single-element calls return a string; multi-element calls return named resolvers." },
  { label: "Caller classes", value: "className", copy: "Pass them to a single call or one named resolver." },
] as const;

const basicCnExample = `import { cn } from "@teacss/classes";

cn("d:flex p:2", "p:4");
// "d:flex p:4"`;

const conditionalCnExample = `const className = cn(
  "d:inline-flex gap:2x p-x:3x",
  [compact && "gap:1x p-x:2x"],
  {
    "bg-color:primary-900": active,
    "text-color:primary-100": active,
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
        active && "bg-color:primary-900 text-color:primary-100",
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
const selectedControlClassName = "border-color:primary-900 bg-color:primary-900 text-color:primary-100";
const outputClassName = "m:0 p:3x overflow-wrap:anywhere border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_10%,transparent)] bg-color:[color-mix(in_oklab,currentColor_5%,transparent)] font-family:mono font-size:[11px] line-height:[1.5]";
const apiSectionTitleClassName = "m-t:5x m-x:0 m-b:0 p-b:2x border-b-width:1 border-b-style:solid border-b-color:[color-mix(in_oklab,currentColor_18%,transparent)] font-size:[20px] font-weight:7x line-height:[1.3]";
const exampleGridClassName = "d:grid grid-columns:[repeat(2,minmax(0,1fr))] grid-columns:[minmax(0,1fr)]@max-[760px] gap:3x";
const exampleCardClassName = "box-sizing:border-box d:grid align-content:start gap:3x min-w:0 p:4 border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)] rd:2x bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]";
const exampleLabelClassName = "m:0 font-family:mono font-size:[11px] font-weight:7x text-color:$teacss-accent";
const exampleNoteClassName = "m:0 font-size:[12px] line-height:[1.5] text-color:[color-mix(in_oklab,currentColor_60%,transparent)]";

const singleRecipeExample = `import { recipe } from "@teacss/classes";

const badge = recipe({
  defaults: "d:inline-flex rd:9999px p-x:2x",
  variants: {
    tone: {
      ready: "bg-color:primary-200 text-color:primary-950",
      queued: "bg-color:neutral-100 text-color:neutral-900",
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
  defaults: {
    frame: "d:grid gap:3x p:4",
    icon: "w:4x h:4x",
    title: "font-weight:7x",
    message: "line-height:[1.5]",
  },
  variants: {
    tone: {
      neutral: { frame: "border-color:neutral-300" },
      success: { frame: "border-color:success-500" },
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
      className: { frame: "bg-color:success-200" },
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
} from "@teacss/classes";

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
  defaults: "outline-width:2",
});

const featuredAction = recipe({
  extend: action,
  variants: {
    size: {
      large: { button: "p-y:3x p-x:4x" },
    },
  },
});`;

const recipeEntryExample = `import { recipe } from "@teacss/classes";

const base = recipe({ defaults: "p:2" });
const child = recipe({ extend: base, defaults: "p:4" });
child(); // "p:4"`;

export function cnLearningTokens(args: LearningArgs) {
  return cnDemoClassName({ active: args.active === true, compact: args.compact === true, className: "p-x:4x" }).split(" ");
}

export const cnLearningCandidates = [...new Set([false, true].flatMap((active) => [false, true].flatMap((compact) => cnLearningTokens({ active, compact }))))];

export function cnLearningCode(args: LearningArgs) {
  return `import { cn } from "@teacss/classes";

const active = ${args.active === true};
const compact = ${args.compact === true};
const callerClassName = "p-x:4x";
const className = cn(
  "${baseButtonClassName}",
  [compact && "gap:1x p-x:2x"],
  {
    "border-color:primary-900": active,
    "bg-color:primary-900": active,
    "text-color:primary-100": active,
  },
  callerClassName,
);

<div className={className}>Composed class preview</div>`;
}

function CnPreview({ args }: { args: LearningArgs }) {
  const previewClassName = cnLearningTokens(args).join(" ");
  return (
    <div className={demoCardClassName}>
      <div className={previewClassName} data-cn-example="interactive" data-learning-target="">
        Composed class preview
      </div>
      <p className={outputClassName}>
        <code data-cn-output="">{previewClassName}</code>
      </p>
    </div>
  );
}

export const classesLearning: LearningDefinition = {
  id: "concepts-classes--classes-story",
  defaultScene: "cn",
  rules,
  scenes: {
    cn: {
      label: "Conditional classes",
      note: "Change Active and Compact to inspect the merged result. The caller's p-x:4x stays last, so it overrides either horizontal padding choice. cn merges tokens; the build generates their CSS.",
      defaults: { active: false, compact: false },
      parameters: {
        active: { label: "Active", options: [false, true] },
        compact: { label: "Compact", options: [false, true] },
      },
      render: (args) => <CnPreview args={args} />,
      tokens: cnLearningTokens,
      code: cnLearningCode,
    },
  },
};

function CnControls() {
  const session = useLearning();
  if (!session) return null;
  const { args, update } = session;
  return (
    <fieldset className={controlRowClassName} aria-label="Class composition choices">
      {(["active", "compact"] as const).map((key) => (
        <button key={key} type="button" aria-pressed={args[key] === true} className={cn(controlButtonClassName, args[key] === true && selectedControlClassName)} onClick={() => update((current) => ({ ...current, [key]: current[key] !== true }))}>
          {key === "active" ? "Active" : "Compact"}
        </button>
      ))}
    </fieldset>
  );
}

export function Classes({ args = {} }: { args?: Record<string, unknown> }) {
  return (
    <LearningSession definition={classesLearning} args={args}>
      <ClassesGuide />
    </LearningSession>
  );
}

function ClassesGuide() {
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
          <GuideW3cLink href="https://www.w3.org/TR/selectors-4/#class-html">class selector</GuideW3cLink>. Import both APIs directly from <GuideStrong>@teacss/classes</GuideStrong> for the fixed Standard and Icons conflict rules.
        </GuideLead>
      </GuideHeader>

      <h2 data-doc-heading="" className={apiSectionTitleClassName}>
        Part 1 · cn
      </h2>
      <GuideSummary ariaLabel="cn API overview" items={classesSummary} />

      <GuideStep n={1} title="Import the shared merger" first>
        <GuideParagraph>Pass class values in source order. Surviving tokens keep that order, while a later token replaces an earlier token when their semantic footprints conflict under the same conditions.</GuideParagraph>
        <GuideCode language="ts">{basicCnExample}</GuideCode>
      </GuideStep>

      <GuideStep n={2} title="Compose conditional inputs">
        <GuideParagraph>
          Use strings for fixed classes, nested arrays for grouped inputs, and objects whose truthy values include their keys. Put a caller's <code>className</code> last when it should have the final override opportunity.
        </GuideParagraph>
        <GuideCode language="ts">{conditionalCnExample}</GuideCode>
        <LearningWorkbench parameterControls={<CnControls />} />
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

      <h2 data-doc-heading="" className={apiSectionTitleClassName}>
        Part 2 · recipe
      </h2>
      <GuideParagraph>
        In TeaCSS, <GuideStrong>recipe</GuideStrong> refers only to typed runtime class composition created with the <GuideStrong>recipe</GuideStrong> helper. Core and preset rules remain utilities.
      </GuideParagraph>
      <GuideSummary ariaLabel="recipe API overview" items={recipeSummary} />

      <GuideStep n={5} title="Define default styles">
        <GuideParagraph>
          Use a class string in <code>defaults</code> for one element's base styles, or a non-empty object for multiple named elements' base styles. Every object key is ordinary; no special <code>root</code> key is required.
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

      <GuideStep n={6} title="Add conditional styles and initial selections">
        <GuideParagraph>
          <code>variants</code> supplies additional styles when a condition is selected. <code>defaultVariants</code> chooses the component's initial conditions and fills omitted selections. Single-element choices are strings; multi-element choices are class target maps.
        </GuideParagraph>
        <GuideParagraph>
          A compound uses a <code>className</code> map for per-element styles, or <code>classKeys</code> with one string <code>className</code> to broadcast styles to several named elements. <code>classKeys</code> is reserved as a variant name. The names <code>parts</code>, <code>styles</code>, and{" "}
          <code>styleKeys</code> remain available as ordinary variant names.
        </GuideParagraph>
        <GuideCode language="ts">{definitionExample}</GuideCode>
        <GuideNote>
          A one-sided <code>true</code> choice remains boolean-capable: boolean <code>false</code> is a branchless state, while the undeclared string <code>"false"</code> is not an alias.
        </GuideNote>
      </GuideStep>

      <GuideStep n={7} title="Resolve shared and element-local selections">
        <GuideParagraph>
          A multi-element recipe call captures shared selections and returns one named resolver for every object-form <code>defaults</code> key. A resolver may adjust only its own selection and append caller <code>className</code> without changing a sibling.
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

      <GuideStep n={9} title="Extend without repeating defaults">
        <GuideParagraph>
          A child keeps the parent's base styles, variants, initial selections, and compounds, then adds its own definition. Omit <code>defaults</code> to inherit the parent's string or object mode and existing named classes. When a child declares <code>defaults</code>, it must keep that same mode; an object child may
          add more names. Extension requires the same loaded classes module as the parent.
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
          Recipe libraries should peer-depend on and externalize <code>@teacss/classes</code> so their parents and children resolve through one loaded module.
        </GuideNote>
      </GuideStep>
    </GuidePage>
  );
}
