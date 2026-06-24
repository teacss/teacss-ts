import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 12, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" } as const;
const chip = { padding: "8px 12px", borderRadius: 6, color: "#fff" } as const;

// Per-property demo: renders above the property's reference table.

export function VariableDemo() {
  return (
    <DemoCanvas title="variable" intro="$name:value defines a CSS custom property on the element; a value-side $name references it. Define on a parent, then consume on the children.">
      <DemoSection label="$brand:#7c3aed  +  bg-color:$brand / text-color:$brand" note="Definition on the parent; color references on the children.">
        <div className="$brand:#7c3aed" style={frame}>
          <span className="bg-color:$brand" style={chip}>
            bg-color:$brand
          </span>
          <span className="text-color:$brand" style={{ ...chip, background: "#fff", border: "1px solid #e4e4e7" }}>
            text-color:$brand
          </span>
        </div>
      </DemoSection>

      <DemoSection label="$brand:#7c3aed  +  border-color:$brand" note="The same custom property drives a border on the child.">
        <div className="$brand:#7c3aed" style={frame}>
          <span className="border-color:$brand" style={{ ...chip, color: "#18181b", background: "#fff", border: "2px solid" }}>
            border-color:$brand
          </span>
        </div>
      </DemoSection>

      <DemoSection label="$gap:1rem  +  p:$gap / gap:$gap" note="One spacing token reused as both padding and flex gap on the children.">
        <div className="$gap:1rem" style={{ outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)" }}>
          <div className="p:$gap gap:$gap" style={{ display: "flex" }}>
            <span style={{ ...chip, background: "#7c3aed" }}>p:$gap</span>
            <span style={{ ...chip, background: "#7c3aed" }}>gap:$gap</span>
          </div>
        </div>
      </DemoSection>

      <DemoSection label="$gap:1rem  +  m:$gap" note="The same token applied as margin around the inner chip.">
        <div className="$gap:1rem" style={{ outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)" }}>
          <span className="m:$gap" style={{ ...chip, background: "#7c3aed", display: "inline-block" }}>
            m:$gap
          </span>
        </div>
      </DemoSection>

      <DemoSection label="$accent:$brand (value-side reference in a definition)" note="$accent is defined as var(--brand), then consumed — definitions can reference other variables.">
        <div className="$brand:#ec4899" style={frame}>
          <span className="$accent:$brand bg-color:$accent" style={chip}>
            bg-color:$accent
          </span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
