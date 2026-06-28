import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "./tailwind.css";

function App() {
  const [active, setActive] = useState(false);

  return (
    <main className="grid min-h-screen place-items-center bg-slate-100 p-6 font-sans text-slate-950">
      <section className="max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-lg ring-1 ring-slate-200">
        <p className="text-sm font-semibold text-brand-500 uppercase tracking-wide">React + Tailwind</p>
        <h1 className="mt-2 text-3xl font-bold">Tailwind baseline for React</h1>
        <p className="mt-3 leading-relaxed text-slate-700">This example intentionally uses only Tailwind so generated output can be compared with the other benchmark fixtures.</p>

        <div className={`mt-5 rounded-2xl p-4 shadow-sm transition-transform ${active ? "scale-105 bg-brand-500 text-white" : "bg-slate-50"}`}>
          <p className="font-bold">Interactive state</p>
          <p className={`mt-1 text-sm ${active ? "text-white" : "text-slate-700"}`}>The class list stays in Tailwind syntax from source to output.</p>
        </div>

        <button type="button" className="mt-5 inline-flex items-center rounded-lg bg-brand-500 px-4 py-2 text-white transition hover:bg-brand-850 hover:shadow-md" onClick={() => setActive((value) => !value)}>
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
