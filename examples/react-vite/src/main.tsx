import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { cn } from "teacss";
import "virtual:teacss.css";
import "./app.css";

function App() {
  const [expanded, setExpanded] = useState(false);

  return (
    <main className="demo-shell d:grid place-items:center p:6">
      <section className="demo-card max-w:2c">
        <p className="text:sm font-weight:6x text-color:brand-500">React + Vite</p>
        <h1 className="m-t:2 text:3xl font-weight:8x">TeaCSS from the public meta package</h1>
        <p className="m-t:3 line-height:relaxed text-color:slate-850">
          This example imports the Vite integration from <code>@teacss/vite</code>, the generated stylesheet from
          <code>virtual:teacss.css</code>, and the runtime merger from <code>teacss</code>.
        </p>

        <div className={cn("m-t:5 radius:3x border-width:1 border-style:solid border-color:slate-500 p:4", expanded && "bg-color:brand-500 text-color:white")}>
          <p className="font-weight:7x">Runtime merge demo</p>
          <p className={cn("m-t:1 text-color:slate-850", expanded && "text-color:white")}>
            The <code>cn</code> call lets the later expanded state override the base color classes.
          </p>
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
