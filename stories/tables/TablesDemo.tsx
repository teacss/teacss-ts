import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const cell = { border: "1px solid #c4b5fd", padding: "6px 10px" } as const;
const head = { ...cell, background: "#ede9fe", fontWeight: 600 } as const;

function ProduceRows() {
  return (
    <>
      <tr>
        <td style={cell}>Apple</td>
        <td style={cell}>Fruit</td>
      </tr>
      <tr>
        <td style={cell}>Carrot</td>
        <td style={cell}>Vegetable</td>
      </tr>
    </>
  );
}

// A table with a deliberately empty cell so `cells-empty` has something to act on.
function GappyRows() {
  return (
    <>
      <tr>
        <td style={cell}>Apple</td>
        <td style={cell}>Fruit</td>
      </tr>
      <tr>
        <td style={cell}>Mystery</td>
        <td style={cell} />
      </tr>
    </>
  );
}

export function TablesDemo() {
  return (
    <DemoCanvas
      title="Tables"
      intro="table-model utilities — border-collapse vs border-separate (with spacing), fixed layout, caption placement, and empty-cell rendering."
    >
      <DemoSection label="border-collapse" note="Collapses adjacent cell borders into a single line.">
        <table className="border-collapse">
          <tbody>
            <ProduceRows />
          </tbody>
        </table>
      </DemoSection>

      <DemoSection label="border-separate border-spacing:2" note="Separated borders with uniform spacing between cells.">
        <table className="border-separate border-spacing:2">
          <tbody>
            <ProduceRows />
          </tbody>
        </table>
      </DemoSection>

      <DemoSection label="border-separate border-spacing-x:4 border-spacing-y:1" note="Independent horizontal and vertical cell spacing.">
        <table className="border-separate border-spacing-x:4 border-spacing-y:1">
          <tbody>
            <ProduceRows />
          </tbody>
        </table>
      </DemoSection>

      <DemoSection label="table-layout:fixed" note="Fixed layout: column widths come from the first row, not the content.">
        <table className="border-collapse table-layout:fixed" style={{ width: 320 }}>
          <colgroup>
            <col style={{ width: 80 }} />
            <col />
          </colgroup>
          <tbody>
            <tr>
              <td style={cell}>A</td>
              <td style={cell}>A very long cell that would otherwise widen this column</td>
            </tr>
            <ProduceRows />
          </tbody>
        </table>
      </DemoSection>

      <DemoSection label="table-layout:auto" note="Auto layout (default): columns size to fit their content.">
        <table className="border-collapse table-layout:auto" style={{ width: 320 }}>
          <tbody>
            <tr>
              <td style={cell}>A</td>
              <td style={cell}>A very long cell that widens this column to fit</td>
            </tr>
            <ProduceRows />
          </tbody>
        </table>
      </DemoSection>

      <DemoSection label="caption-side:top" note="Caption rendered above the table (the default side).">
        <table className="border-collapse caption-side:top">
          <caption style={{ padding: 4, color: "#71717a" }}>Produce</caption>
          <tbody>
            <ProduceRows />
          </tbody>
        </table>
      </DemoSection>

      <DemoSection label="caption-side:bottom" note="Moves the caption below the table.">
        <table className="border-collapse caption-side:bottom">
          <caption style={{ padding: 4, color: "#71717a" }}>Produce</caption>
          <tbody>
            <ProduceRows />
          </tbody>
        </table>
      </DemoSection>

      <DemoSection label="border-separate border-spacing:2 cells-empty:show" note="Empty cells still draw their borders/background.">
        <table className="border-separate border-spacing:2 cells-empty:show">
          <tbody>
            <GappyRows />
          </tbody>
        </table>
      </DemoSection>

      <DemoSection label="border-separate border-spacing:2 cells-empty:hide" note="Empty cells render no border or background.">
        <table className="border-separate border-spacing:2 cells-empty:hide">
          <tbody>
            <GappyRows />
          </tbody>
        </table>
      </DemoSection>

      <DemoSection label="border-collapse" note="Full table with a header row and collapsed borders.">
        <table className="border-collapse">
          <thead>
            <tr>
              <th style={head}>Name</th>
              <th style={head}>Category</th>
            </tr>
          </thead>
          <tbody>
            <ProduceRows />
          </tbody>
        </table>
      </DemoSection>
    </DemoCanvas>
  );
}
