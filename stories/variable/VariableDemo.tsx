import type { CSSProperties } from "react";
import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";
import { RuleGuidanceTable, rulePreviewRow, ruleStack } from "../_shared/RuleTokenGallery";

const frame: CSSProperties = {
  outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)",
  background: "color-mix(in oklab, currentColor 3%, transparent)",
  padding: 12,
};
const wrap: CSSProperties = { ...rulePreviewRow, gap: 10, alignItems: "center" };
const chip: CSSProperties = { padding: "8px 12px", borderRadius: 6, display: "inline-block" };

export function VariableDemo() {
  return (
    <DemoCanvas title="variable" intro="$name:value defines a CSS custom property on the element; a value-side $name references it. Define on a parent, then consume on the children.">
      <DemoSection label="$name:value / property:$name" note="Variables are most useful when a parent defines the token and multiple children consume it through different properties.">
        <div style={ruleStack}>
          <RuleGuidanceTable
            anchorPrefix="variable"
            rows={[
              { className: "$brand:#7c3aed", guidance: "Define a local CSS custom property on the current element.", css: "--brand:#7c3aed;" },
              { className: "$gap:1rem", guidance: "Use a semantic spacing variable when children should share one measurement.", css: "--gap:1rem;" },
              { className: "$x:$gap", guidance: "Define one custom property from another custom property.", css: "--x:var(--gap);" },
              { className: "p:$gap", guidance: "Reference a spacing variable as padding.", css: "padding:var(--gap);" },
              { className: "m:$gap", guidance: "Reference a spacing variable as margin.", css: "margin:var(--gap);" },
              { className: "w:$gap", guidance: "Reference a spacing variable as width.", css: "width:var(--gap);" },
            ]}
          />

          <div className="$brand:#7c3aed" style={{ ...frame, ...wrap }}>
            <span className="bg-color:$brand text-color:white" style={chip}>
              bg-color:$brand
            </span>
            <span className="text-color:$brand" style={{ ...chip, background: "#fff", border: "1px solid #e4e4e7" }}>
              text-color:$brand
            </span>
            <span className="border-color:$brand" style={{ ...chip, color: "#18181b", background: "#fff", borderWidth: 2, borderStyle: "solid" }}>
              border-color:$brand
            </span>
          </div>

          <div className="$gap:1rem" style={frame}>
            <div className="p:$gap gap:$gap" style={{ display: "flex", flexWrap: "wrap" }}>
              <span className="bg-color:violet-700 text-color:white" style={chip}>
                p:$gap
              </span>
              <span className="bg-color:violet-700 text-color:white" style={chip}>
                gap:$gap
              </span>
            </div>
          </div>

          <div className="$gap:1rem" style={frame}>
            <span className="m:$gap bg-color:violet-700 text-color:white" style={chip}>
              m:$gap
            </span>
          </div>

          <div className="$gap:8rem" style={frame}>
            <span className="w:$gap bg-color:violet-700 text-color:white" style={{ ...chip, textAlign: "center" }}>
              w:$gap
            </span>
          </div>

          <div className="$brand:#ec4899" style={{ ...frame, ...wrap }}>
            <span className="$accent:$brand bg-color:$accent text-color:white" style={chip}>
              $accent:$brand
            </span>
          </div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
