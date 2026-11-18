import { ArrowUpRight, ChevronDown, RotateCcw, Share2 } from "lucide-react";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { SYNTAX_THEME_CLASS_NAME } from "../../../../stories/concepts/syntax/syntaxColors";
import { TokenText } from "../../../../stories/concepts/syntax/TokenText";
import { CodePanel } from "../CodePanel";
import { useLearning } from "./LearningContext";
import { defaultLearningArgs, type LearningValue, learningCode, learningCss, learningShareUrl } from "./model";

export const learningControlClassName =
  "min-h:9 min-h:8@sm p-block:1 p-inline:3 border-width:1 border-color:neutral-600 border-color:neutral-700@hover rd:2x bg-color:neutral-200 bg-color:neutral-300@hover text-color:neutral-950 font-size:3x font-size:2x@sm line-height:3x line-height:2x@sm cursor:pointer outline-color:focused-900@focus-visible outline-style:solid@focus-visible outline-width:2@focus-visible outline-offset:2";

export function LearningWorkbench({ parameterControls }: { parameterControls?: ReactNode } = {}) {
  const session = useLearning();
  const [tab, setTab] = useState("usage");
  const [share, setShare] = useState("");
  const [shareLink, setShareLink] = useState("");
  const request = useRef(0);
  const preview = useRef<HTMLDivElement>(null);
  const [measurements, setMeasurements] = useState<{ property: string; value: string }[]>([]);
  const codeId = useId();
  const configuration = JSON.stringify(session?.args);
  useEffect(() => {
    request.current += 1;
    setShare("");
    setShareLink("");
    return () => {
      request.current += 1;
    };
  }, [configuration, session?.definition.id, JSON.stringify(session?.globals)]);
  useEffect(() => {
    const target = preview.current?.querySelector<HTMLElement>("[data-learning-target]");
    if (!target) {
      setMeasurements([]);
      return;
    }
    const measure = () => {
      const css = getComputedStyle(target);
      const scene = session?.definition.scenes[String(session.args.scene)];
      const selected = scene?.tokens(session?.args ?? {}) ?? [];
      const declarations = selected
        .flatMap((token) => (session?.definition.declarations?.[token] ?? "").split(";"))
        .map((value) => value.slice(0, value.indexOf(":")).trim())
        .filter((value) => value && !value.includes("{") && !value.startsWith("--"));
      const properties = [...new Set(scene?.properties?.(session?.args ?? {}) ?? (declarations.length ? declarations : ["display", "padding", "margin", "inline-size"]))];
      setMeasurements(properties.map((property) => ({ property, value: css.getPropertyValue(property) || "Not supported in this context" })));
    };
    let frameId = 0;
    const schedule = () => {
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(target);
    // Palette decorators can commit root attributes after this effect runs.
    const themeObserver = new MutationObserver(schedule);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-css-appearance", "data-css-primary", "data-css-neutral"] });
    window.addEventListener("resize", schedule);
    measure();
    return () => {
      observer.disconnect();
      themeObserver.disconnect();
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", schedule);
    };
  }, [configuration, session?.definition.id, session?.resetRevision, JSON.stringify(session?.globals)]);
  if (!session) return null;
  const { definition, args, update, reset } = session;
  const scene = definition.scenes[String(args.scene)];
  const tokens = scene.tokens(args);
  const generatedCss = definition.rules ? learningCss(definition, args) : undefined;
  const tabs = generatedCss === undefined ? ["usage"] : ["usage", "css"];
  const codeToolbar = (
    <div role="tablist" aria-label="Example code" data-learning-code-tabs="">
      {tabs.map((key) => (
        <button
          type="button"
          role="tab"
          id={`${codeId}-${key}`}
          aria-selected={tab === key}
          aria-controls={`${codeId}-panel`}
          tabIndex={tab === key ? 0 : -1}
          key={key}
          onClick={() => setTab(key)}
          onKeyDown={(event) => {
            if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
            event.preventDefault();
            const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
            const next = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : (tabs.indexOf(key) + (event.key === (rtl ? "ArrowLeft" : "ArrowRight") ? 1 : -1) + tabs.length) % tabs.length;
            setTab(tabs[next]);
            event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`[id="${codeId}-${tabs[next]}"]`)?.focus();
          }}
        >
          {key === "usage" ? "Usage code" : "Generated CSS"}
        </button>
      ))}
    </div>
  );
  return (
    <section className={`${SYNTAX_THEME_CLASS_NAME} material-surface`} data-learning-workbench={definition.id} data-learning-scene={String(args.scene)} data-learning-args={JSON.stringify(args)}>
      <header data-learning-header="">
        <h2 className="heading-3x" id="learning-example" tabIndex={-1} data-doc-heading="">
          Try it
        </h2>
        <div data-learning-actions="">
          <button type="button" aria-label="Reset example" onClick={reset}>
            <RotateCcw size={14} strokeWidth={1.5} aria-hidden="true" />
            Reset example
          </button>
          <button
            type="button"
            aria-label="Share example"
            onClick={async () => {
              const url = learningShareUrl(window.location.href, definition.id, args, session.globals);
              const current = ++request.current;
              setShare("Copying link…");
              setShareLink("");
              try {
                if (!navigator.clipboard) throw new Error("Clipboard unavailable");
                await navigator.clipboard.writeText(url);
                if (current === request.current) setShare("Link copied");
              } catch {
                if (current !== request.current) return;
                setShare("Copy failed. Copy the link below.");
                setShareLink(url);
              }
            }}
          >
            <Share2 size={14} strokeWidth={1.5} aria-hidden="true" />
            Share example
          </button>
        </div>
      </header>
      <div data-learning-layout="">
        <div data-learning-inspector="">
          <div data-learning-controls="">
            {Object.keys(definition.scenes).length > 1 ? (
              <label data-learning-field="">
                <span>Scenario</span>
                <span data-learning-select="">
                  <select aria-label="Scenario" aria-describedby={`${codeId}-note`} value={String(args.scene)} onChange={(event) => update(defaultLearningArgs(definition, event.currentTarget.value))}>
                    {Object.entries(definition.scenes).map(([key, item]) => (
                      <option value={key} key={key}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={14} strokeWidth={1.5} aria-hidden="true" />
                </span>
              </label>
            ) : null}
            {parameterControls ??
              Object.entries(scene.parameters ?? {}).map(([key, parameter]) => (
                <label key={key} data-learning-field="">
                  <span>{parameter.label}</span>
                  <span data-learning-select="">
                    <select aria-label={parameter.label} value={String(args[key])} onChange={(event) => update({ [key]: parameter.options.find((option) => String(option) === event.currentTarget.value) as LearningValue })}>
                      {parameter.options.map((option) => (
                        <option value={String(option)} key={String(option)}>
                          {parameter.labels?.[String(option)] ?? String(option)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={14} strokeWidth={1.5} aria-hidden="true" />
                  </span>
                </label>
              ))}
          </div>
          <p data-learning-note="" id={`${codeId}-note`}>
            {scene.note}
          </p>
          {session.notice ? (
            <p role="status" data-learning-feedback="">
              {session.notice}
            </p>
          ) : null}
          {share ? (
            <p role="status" data-learning-feedback="">
              {share}
            </p>
          ) : null}
          {shareLink ? (
            <label data-learning-share="">
              Example link
              <input aria-label="Example link" readOnly value={shareLink} onFocus={(event) => event.currentTarget.select()} />
            </label>
          ) : null}
        </div>
        <div data-learning-output="">
          <div key={`${args.scene}:${session.resetRevision ?? 0}`} ref={preview} className="material-sunken rd:4x" data-learning-preview="" data-learning-scene={String(args.scene)}>
            {generatedCss === undefined ? null : <style>{generatedCss}</style>}
            {scene.baseline ? (
              <div data-learning-comparison="">
                <div data-learning-example="">
                  <div data-learning-example-label="">
                    <strong>Current example</strong>
                    <span data-learning-token="">
                      {tokens.map((token) => (
                        <code key={token}>
                          <TokenText token={token} />
                        </code>
                      ))}
                    </span>
                  </div>
                  {scene.render(args, definition)}
                </div>
                <div data-learning-example="">
                  <div data-learning-example-label="">
                    <strong>Baseline</strong>
                    <span data-learning-baseline-label="">Without this rule</span>
                  </div>
                  {scene.baseline(args, definition)}
                </div>
              </div>
            ) : (
              <>
                <div data-learning-example-label="">
                  <strong>Current example</strong>
                  <span data-learning-token="">
                    {tokens.map((token) => (
                      <code key={token}>
                        <TokenText token={token} />
                      </code>
                    ))}
                  </span>
                </div>
                {scene.render(args, definition)}
              </>
            )}
          </div>
          {measurements.length ? (
            <div data-learning-measurement="">
              <span>Computed styles</span>
              <dl>
                {measurements.map(({ property, value }) => (
                  <div key={property}>
                    <dt>{property}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
        </div>
      </div>
      <section aria-label="Current usage" data-learning-code="">
        <CodePanel code={tab === "css" && generatedCss !== undefined ? generatedCss : learningCode(definition, args)} presentation="learning" toolbar={codeToolbar} listingId={`${codeId}-panel`} labelledBy={`${codeId}-${tab}`} />
      </section>
      {definition.applyToken ? (
        <a href="#token-reference" data-learning-reference="">
          Browse all values
          <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
        </a>
      ) : null}
    </section>
  );
}
