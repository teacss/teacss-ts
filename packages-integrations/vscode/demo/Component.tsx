// Tests the extension in TS/JSX (`className`).
// Same highlighting / hover / color / completion should work here.
export function Card() {
  return (
    <div className="d:flex gap:4 p:4 bg-color:white radius:4 shadow:md">
      <span className="text-color:blue-400 font-weight:bold text-size:lg@md">Title</span>
      <button type="button" className="bg-color:blue-500 text-color:white p:2 radius:4 bg-color:blue-500@hover text-color:white!">
        Action
      </button>
    </div>
  );
}
