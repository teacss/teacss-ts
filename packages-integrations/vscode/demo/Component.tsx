// Tests the extension in TS/JSX (`className`).
// Same highlighting / hover / color / completion should work here.
export function Card() {
  return (
    <div className="flex gap:4 p:4 bg:white rounded:4 shadow:md">
      <span className="text:blue-05 font-weight:bold text:lg@md">Title</span>
      <button type="button" className="bg:blue-06 text:white p:2 rounded:4 bg:blue-06@hover text:white!">
        Action
      </button>
    </div>
  );
}
