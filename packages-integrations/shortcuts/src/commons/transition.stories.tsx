import { specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import preview from "#.storybook/preview";

const LABEL = `inline-centered min-h:8 p-x:3 rd:$radius-md border-width:1 ${tone.outline}`;

const rows = [
  specimenRow("properties", [
    {
      caption: "transition-none · transition-all · transition-colors · transition-opacity · transition-shadow · transition-transform",
      node: (
        <div className="hstack flex-wrap:wrap gap:2">
          <span className={`transition-none ${LABEL}`}>none</span>
          <span className={`transition-all ${LABEL}`}>all</span>
          <span className={`transition-colors ${LABEL}`}>colors</span>
          <span className={`transition-opacity ${LABEL}`}>opacity</span>
          <span className={`transition-shadow ${LABEL}`}>shadow</span>
          <span className={`transition-transform ${LABEL}`}>transform</span>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "shortcuts/transition",
  component: VariantGrid,
  args: { rows },
});

export const Transition = meta.story({ name: "transition" });
