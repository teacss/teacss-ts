import { cn } from "@teacss/classes";
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./app.css";

function App() {
  const [active, setActive] = useState(false);

  return (
    <main className="rsbuild-shell d:grid place-items:center p:6">
      <section className="rsbuild-card max-w:2c">
        <p className="text:sm font-weight:6x text-color:rs-500">React + Rsbuild</p>
        <h1 className="m-t:2 text:3xl font-weight:8x">TeaCSS through a normal CSS entry</h1>
        <p className="m-t:3 line-height:relaxed text-color:slate-850">
          This example imports the Rsbuild integration from <code>@teacss/rsbuild</code>, then lets the plugin replace <code>@teacss</code> inside <code>index.css</code>.
        </p>

        <div className={cn("m-t:5 rd:3x border-width:1 border-style:solid border-color:slate-500 p:4", active && "bg-color:rs-500 text-color:white")}>
          <p className="font-weight:7x">Runtime merge demo</p>
          <p className={cn("m-t:1 text-color:slate-850", active && "text-color:white")}>
            The <code>cn</code> call keeps conditional class output predictable as state changes.
          </p>
        </div>

        <button type="button" className="rsbuild-button m-t:5" onClick={() => setActive((value) => !value)}>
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
