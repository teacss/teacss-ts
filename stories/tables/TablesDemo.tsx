import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const cell = { border: "1px solid #c4b5fd", padding: "6px 10px" } as const;

function SampleRows() {
  return (
    <>
      <tr><td style={cell}>Apple</td><td style={cell}>Fruit</td></tr>
      <tr><td style={cell}>Carrot</td><td style={cell}>Vegetable</td></tr>
    </>
  );
}

export function TablesDemo() {
  return (
    <DemoCanvas title="Tables" intro="border-collapse, table-layout, caption-side, and border-spacing utilities.">
      <DemoSection label="border-collapse" note="Collapses adjacent cell borders into one.">
        <table className="border-collapse"><tbody><SampleRows /></tbody></table>
      </DemoSection>

      <DemoSection label="border-separate border-spacing:2" note="Separated borders with spacing between cells.">
        <table className="border-separate border-spacing:2"><tbody><SampleRows /></tbody></table>
      </DemoSection>

      <DemoSection label="caption-side:bottom" note="Moves the caption below the table.">
        <table className="border-collapse caption-side:bottom">
          <caption style={{ padding: 4, color: "#71717a" }}>Produce</caption>
          <tbody><SampleRows /></tbody>
        </table>
      </DemoSection>
    </DemoCanvas>
  );
}
