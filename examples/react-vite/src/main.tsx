import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "virtual:teacss.css";
import "./app.css";

function App() {
  const [expanded, setExpanded] = useState(false);

  return (
    <main className="demo-shell d:grid pli:center p:6">
      <section className="demo-card max-w:2c">
        <p className="text:sm font-weight:6x text-color:brand-500">React + Vite</p>
        <h1 className="m-t:2 text:3xl font-weight:8x">TeaCSS through Vite</h1>
        <p className="m-t:3 line-height:relaxed text-color:slate-850">
          This example imports the Vite integration from <code>@teacss/vite-ts</code> and the generated stylesheet from
          <code>virtual:teacss.css</code>.
        </p>

        <div className={`m-t:5 rd:3x border-width:1 border-style:solid border-color:slate-500 p:4 ${expanded ? "bg-color:brand-500 text-color:white" : ""}`}>
          <p className="font-weight:7x">State demo</p>
          <p className={`m-t:1 ${expanded ? "text-color:white" : "text-color:slate-850"}`}>The expanded state swaps the color classes.</p>
        </div>

        <button type="button" className="demo-button m-t:5" onClick={() => setExpanded((value) => !value)}>
          Toggle state
        </button>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
