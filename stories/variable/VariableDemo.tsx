import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const frame = { outline: "1px dashed #a1a1aa", background: "#faf5ff", padding: 12, display: "flex", gap: 8 } as const;
const chip = { padding: "8px 12px", borderRadius: 6, color: "#fff" } as const;

export function VariableDemo() {
  return (
    <DemoCanvas title="Variables" intro="$name:value defines a CSS custom property; a value-side $name references it. The parent defines --brand; children consume it.">
      <DemoSection label="$brand:#7c3aed  +  bg-color:$brand / text-color:$brand" note="Definition on the parent; references on the children.">
        <div className="$brand:#7c3aed" style={frame}>
          <span className="bg-color:$brand" style={chip}>bg-color:$brand</span>
          <span className="text-color:$brand" style={{ ...chip, background: "#fff", border: "1px solid #e4e4e7" }}>text-color:$brand</span>
        </div>
      </DemoSection>

      <DemoSection label="$accent:$brand (value-side reference in a definition)" note="$accent is defined as var(--brand), then consumed.">
        <div className="$brand:#ec4899" style={frame}>
          <span className="$accent:$brand bg-color:$accent" style={chip}>bg-color:$accent</span>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
