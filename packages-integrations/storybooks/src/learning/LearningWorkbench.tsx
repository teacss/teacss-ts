import { type ReactNode, useEffect, useRef, useState } from "react";
import { CodePanel } from "../CodePanel";
import { useLearning } from "./LearningContext";
import { defaultLearningArgs, type LearningValue, learningCode, learningCss, learningShareUrl } from "./model";

export const learningControlClassName = "min-h:[40px] p-block:2 p-inline:3 border-width:1 border-color:neutral-500 rd:2x bg-color:neutral-100 text-color:neutral-950 font-size:[14px] cursor:pointer outline-color:focused-900@focus-visible outline-style:solid@focus-visible outline-width:2@focus-visible outline-offset:2";

export function LearningWorkbench({ parameterControls }: { parameterControls?: ReactNode } = {}) {
  const session = useLearning();
  const [tab, setTab] = useState("usage");
  const [share, setShare] = useState("");
  const request = useRef(0);
  const preview = useRef<HTMLDivElement>(null);
  const [measurement, setMeasurement] = useState("");
  const configuration = JSON.stringify(session?.args);
  useEffect(() => {
    request.current += 1;
    setShare("");
    return () => {
      request.current += 1;
    };
  }, [configuration, session?.definition.id, JSON.stringify(session?.globals)]);
  useEffect(() => {
    const target = preview.current?.querySelector<HTMLElement>("[data-learning-target]");
    if (!target) {
      setMeasurement("");
      return;
    }
    const measure = () => {
      const css = getComputedStyle(target);
      const selected = session?.definition.scenes[String(session.args.scene)]?.tokens(session.args) ?? [];
      const declarations = selected
        .flatMap((token) => (session?.definition.declarations?.[token] ?? "").split(";"))
        .map((value) => value.slice(0, value.indexOf(":")).trim())
        .filter((value) => value && !value.includes("{") && !value.startsWith("--"));
      const properties = [...new Set(declarations.length ? declarations : ["display", "padding", "margin", "inline-size"])];
      setMeasurement(`Computed: ${properties.map((property) => `${property} ${css.getPropertyValue(property) || "not available in this browser/context"}`).join("; ")}`);
    };
    let frameId = 0;
    const schedule = () => {
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(target);
    window.addEventListener("resize", schedule);
    measure();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", schedule);
    };
  }, [configuration, session?.definition.id]);
  if (!session) return null;
  const { definition, args, update, reset } = session;
  const scene = definition.scenes[String(args.scene)];
  return (
    <section className="d:grid gap:4 min-w:0" data-learning-workbench={definition.id}>
      <h2 id="learning-example" tabIndex={-1} data-doc-heading="" className="m:0 font-size:[18px] font-weight:7x">
        Try it
      </h2>
      <div className="d:flex flex-wrap:wrap gap:3 align-items:end">
        {Object.keys(definition.scenes).length > 1 ? (
          <label className="d:grid gap:1 font-size:[14px]">
            Scenario
            <select aria-label="Scenario" className={learningControlClassName} value={String(args.scene)} onChange={(event) => update(defaultLearningArgs(definition, event.currentTarget.value))}>
              {Object.entries(definition.scenes).map(([key, item]) => (
                <option value={key} key={key}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        {parameterControls ??
          Object.entries(scene.parameters ?? {}).map(([key, parameter]) => (
            <label key={key} className="d:grid gap:1 font-size:[14px]">
              {parameter.label}
              <select
                aria-label={parameter.label}
                className={learningControlClassName}
                value={String(args[key])}
                onChange={(event) => {
                  const value = parameter.options.find((option) => String(option) === event.currentTarget.value) as LearningValue;
                  update({ [key]: value });
                }}
              >
                {parameter.options.map((option) => (
                  <option value={String(option)} key={String(option)}>
                    {parameter.labels?.[String(option)] ?? String(option)}
                  </option>
                ))}
              </select>
            </label>
          ))}
        <button type="button" className={learningControlClassName} onClick={reset}>
          Reset example
        </button>
        <button
          type="button"
          className={learningControlClassName}
          onClick={() => {
            const url = learningShareUrl(window.location.href, definition.id, args, session.globals);
            const current = ++request.current;
            setShare(url);
            void navigator.clipboard?.writeText(url).then(
              () => {
                if (current === request.current) setShare("Link copied");
              },
              () => {},
            );
          }}
        >
          Share example
        </button>
      </div>
      <p className="m:0 font-size:[14px] text-color:neutral-900">{scene.note}</p>
      {session.notice ? <p role="status">{session.notice}</p> : null}
      {share ? (
        <p role="status" className="m:0 font-size:[13px] overflow-wrap:anywhere">
          {share}
        </p>
      ) : null}
      <div key={`${args.scene}:${session.resetRevision ?? 0}`} ref={preview} className="p:4 rd:3x border-width:1 border-color:neutral-400 bg-color:neutral-150 min-w:0" data-learning-preview="">
        <style>{learningCss(definition, args)}</style>
        {scene.baseline ? (
          <div className="d:grid grid-columns:[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap:4">
            <div className="d:grid gap:2 min-w:0">
              <strong className="font-size:[13px]">Current example</strong>
              {scene.render(args, definition)}
            </div>
            <div className="d:grid gap:2 min-w:0">
              <strong className="font-size:[13px]">Baseline</strong>
              {scene.baseline(args, definition)}
            </div>
          </div>
        ) : (
          scene.render(args, definition)
        )}
      </div>
      {measurement ? (
        <p className="m:0 font-size:[13px] text-color:neutral-900" data-learning-measurement="">
          {measurement}
        </p>
      ) : null}
      <section className="d:grid gap:2 min-w:0" aria-label="Current usage" data-learning-code="">
        <div className="d:flex gap:2">
          <button type="button" className={learningControlClassName} aria-pressed={tab === "usage"} onClick={() => setTab("usage")}>
            Usage code
          </button>
          <button type="button" className={learningControlClassName} aria-pressed={tab === "css"} onClick={() => setTab("css")}>
            Generated CSS
          </button>
        </div>
        <CodePanel key={tab} code={tab === "usage" ? learningCode(definition, args) : learningCss(definition, args)} defaultOpen />
      </section>
      {definition.applyToken ? (
        <a href="#token-reference" className="font-size:[14px] decoration-line:underline">
          Back to reference
        </a>
      ) : null}
    </section>
  );
}
