import { specimenRow, VariantGrid } from "@teacss/storybooks";
import preview from "#.storybook/preview";
import { DesignExamples, DesignTokens } from "../_design/DesignTokens";
import { designDefinition, designTokenGroups } from "../_design/tokens";

const configuration = `@presets "standard,official";
@primary "gray,gold,red,blue";
@neutral "sage,slate";
@focused "gray,blue";
@teacss;

/* Optional override of one semantic use. */
@custom { --color-primary-solid: #805e00; }`;
const rows = [
  specimenRow(
    "color ownership",
    [
      {
        node: (
          <div className="vstack gap:3 w:100%">
            <p>Primary creates emphasis. Neutral builds the interface. Semantic colors communicate state.</p>
            <p>Standard supplies seven role palettes. Primary defaults to gray and neutral to sage. Official supplies the semantic names below, including page surfaces, text and borders.</p>
            <p>Declare selectable palettes in the CSS entry, then use data-css-primary and data-css-neutral. Components keep their class names when the palette changes. Lists declare available choices; the first item does not change the default.</p>
            <p>Focused follows the region’s neutral palette by default. Declare alternatives with @focused and select with data-css-focused to override it. Apply the color with @focus-visible; the selection attribute does not create focus.</p>
            <a className="decoration-line:underline focus-ring" href="/?path=/story/standard-bases--theme">
              Theme, role palettes and region selection
            </a>
            <pre className="m:0 p:4 white-space:pre-wrap font-size:1x bg-color:$color-neutral-background">
              <code>{configuration}</code>
            </pre>
          </div>
        ),
      },
    ],
    { code: false, stacked: true },
  ),
  ...designTokenGroups.map((group) => specimenRow(group.title, [{ node: <DesignTokens group={group} /> }], { code: false, stacked: true })),
  specimenRow(
    "paired uses",
    [
      {
        node: (
          <div className="vstack gap:4">
            <p>Pair background with foreground, and solid with solid-foreground. Border is decorative; border-strong is for controls; focused is for focus outlines. Check contrast again after changing palettes.</p>
            <div className="hstack gap:3">
              <button className="btn bg-color:$color-primary-solid text-color:$color-primary-solid-foreground bg-color:$color-primary-solid-hover@hover focus-ring outline-offset:2 outline-style:solid@focus-visible outline-color:$color-focused@focus-visible" type="button">
                Primary action
              </button>
              <button className="btn bg-color:$color-neutral-background text-color:$color-neutral-foreground bg-color:$color-neutral-background-hover@hover focus-ring" type="button">
                Auxiliary action
              </button>
            </div>
            <DesignExamples />
          </div>
        ),
      },
    ],
    { code: false, stacked: true },
  ),
  specimenRow(
    "semantic defaults",
    [
      {
        node: (
          <div className="vstack gap:3">
            <p>All semantic defaults are provided by Official. Ordinary colors reference primary or neutral; status and focus colors reference their own role. Backdrop is the explicit black-alpha exception. Non-color scales and utilities belong to Standard.</p>
            <pre className="m:0 p:4 white-space:pre-wrap font-size:1x bg-color:$color-neutral-background">
              <code>{designDefinition}</code>
            </pre>
          </div>
        ),
      },
    ],
    { code: false, stacked: true },
  ),
];
const meta = preview.meta({ title: "official/commons", component: VariantGrid, args: { rows, title: "Design — semantic variables" } });
export const Design = meta.story({ name: "design" });
