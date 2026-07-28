// concept/classes - rendered examples of the public TeaCSS recipe API.

import { defineRecipe } from "teacss";
import { GuideHeader, GuideLead, GuidePage, GuideStrong, GuideW3cLink } from "../_shared/GuideDocs";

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

const sectionClassName = "d:grid gap:3x p-y:[22px] border-t-width:1 border-t-style:solid border-t-color:[color-mix(in_oklab,currentColor_12%,transparent)]";
const sectionTitleClassName = "m:0 font-size:[17px] font-weight:7x";
const sectionCopyClassName = "m:0 max-w:[72ch] font-size:[13px] line-height:[1.55] text-color:[color-mix(in_oklab,currentColor_65%,transparent)]";
const exampleGridClassName = "d:grid grid-columns:[repeat(2,minmax(0,1fr))] grid-columns:[minmax(0,1fr)]@max-[760px] gap:3x";
const exampleCardClassName = "box-sizing:border-box d:grid align-content:start gap:3x min-w:0 p:4 border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_12%,transparent)] radius:2x bg-color:[color-mix(in_oklab,currentColor_3%,transparent)]";
const exampleLabelClassName = "m:0 font-family:mono font-size:[11px] font-weight:7x text-color:$teacss-accent";
const exampleNoteClassName = "m:0 font-size:[12px] line-height:[1.5] text-color:[color-mix(in_oklab,currentColor_60%,transparent)]";

export function Classes() {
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
          Recipes keep a component's class decisions in one typed definition, then return ordinary values for the <GuideW3cLink href="https://www.w3.org/TR/selectors-4/#class-html">class selector</GuideW3cLink>. The normal <GuideStrong>teacss</GuideStrong> entry applies the official merger to every resolved part.
        </GuideLead>
      </GuideHeader>

      <section className={sectionClassName} aria-labelledby="classes-root-only">
        <h2 id="classes-root-only" className={sectionTitleClassName}>
          One root
        </h2>
        <p className={sectionCopyClassName}>A root-only recipe is enough for small component surfaces such as status badges.</p>
        <div className={exampleCardClassName}>
          <p className={exampleLabelClassName}>Root-only recipe</p>
          <div>
            <span className={status.root()} data-recipe-example="root-only">
              Ready to ship
            </span>
          </div>
        </div>
      </section>

      <section className={sectionClassName} aria-labelledby="classes-parts">
        <h2 id="classes-parts" className={sectionTitleClassName}>
          Parts stay independent
        </h2>
        <p className={sectionCopyClassName}>A recipe call captures shared selections. A resolver can then adjust only its own part without mutating a sibling resolver.</p>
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
      </section>

      <section className={sectionClassName} aria-labelledby="classes-extension">
        <h2 id="classes-extension" className={sectionTitleClassName}>
          Extend an owned recipe
        </h2>
        <p className={sectionCopyClassName}>A child recipe keeps the parent parts and variants, then adds its own size and emphasis.</p>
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
      </section>
    </GuidePage>
  );
}
