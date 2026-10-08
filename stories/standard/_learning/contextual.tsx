import { type LearningArgs, type LearningDefinition, type LearningScene, learningControlClassName, useLearning } from "@teacss/storybooks/learning";
import { cloneElement, isValidElement, type ReactNode, useEffect, useRef, useState } from "react";
import { specimenCode } from "../../../packages-integrations/storybooks/src/specimen-code";
import { DEFAULT_BREAKPOINTS, DEFAULT_CONTAINERS } from "../../../packages-presets/preset-standard/src/conditions/vocabulary";

const frame = "box-sizing:border-box min-w:0 max-w:100% p:4 border-width:1 border-style:solid border-color:neutral-500 bg-color:neutral-100 text-color:neutral-950";
const tile = "box-sizing:border-box d:grid place-items:center flex-shrink:0 w:[48px] h:[48px] bg-color:primary-900 text-color:primary-100 rd:2x font-weight:7x";
const stack = "d:grid grid-columns:[minmax(0,1fr)] gap:3 min-w:0";
const note = "m:0 font-size:[13px] line-height:[1.5] overflow-wrap:anywhere";
const directions = ["row", "row-reverse", "column", "column-reverse"];
const durations = ["0", "200", "300", "500", "700", "1000"];
const motion = "animation:spin animation-name:spin animation-timing:linear animation-iteration:infinite animation-play:paused!@motion-reduce";
const languageToken = "p:10@lang-zh-CN";
const groupTokens = ["bg-color:neutral-950@group-data-active", "text-color:neutral-100@group-data-active", "border-color:neutral-950@group-data-active"];
const targetToken = (args: LearningArgs) => (args.targetOwner === "subject" ? "text-color:red-500@>li@hover" : "text-color:red-500@>li:hover");
const containerWidthToken = (args: LearningArgs) => (args.containerWidth === 440 ? "w:[440px]" : "w:[320px]");
const durationToken = (args: LearningArgs) => `animation-duration:${args.durationValue === "two-seconds" ? "[2s]" : args.durationValue}`;

export const contextualCandidates = [
  ...new Set([
    ...`${frame} ${tile} ${stack} ${note} ${motion} ${learningControlClassName}`.split(/\s+/),
    ...directions.map((direction) => `flex-direction:${direction}`),
    ...Object.keys(DEFAULT_BREAKPOINTS).map((breakpoint) => `flex-direction:row@${breakpoint}`),
    ...durations.map((duration) => `animation-duration:${duration}`),
    ...groupTokens,
    "flex-wrap:wrap",
    "d:flex",
    "d:block",
    "d:none",
    "d:flex@md@max-lg",
    "gap:3",
    "p:6",
    "p:2",
    "p:4",
    "m:0",
    "min-h:[200px]",
    "overflow:auto",
    "list-style-type:none",
    "writing-mode:horizontal-tb",
    "writing-mode:vertical-rl",
    "text-color:teal-700@hover",
    "text-color:teal-700@focus-visible",
    "text-color:red-500@>li:hover",
    "text-color:red-500@>li@hover",
    "bg-color:red-500@group-hover@hover@md",
    languageToken,
    "bg-color:primary-900@min-[600px]",
    "text-color:primary-100@min-[600px]",
    "container-type:inline-size",
    "w:[320px]",
    "w:[440px]",
    "w:100%",
    "h:[180px]",
    "flex-direction:row@container-sm",
    "animation-duration:[2s]",
    "animation-duration:auto",
    "animation-play:paused!",
    "min-h:[96px]",
    "border-width:0",
  ]),
];

function snippet(node: ReactNode): string {
  const clean = (value: ReactNode): ReactNode => {
    if (Array.isArray(value)) return value.map(clean);
    if (!isValidElement<Record<string, unknown>>(value)) return value;
    const props: Record<string, unknown> = {};
    for (const name of Object.keys(value.props)) if (name.startsWith("data-learning-")) props[name] = undefined;
    if ("children" in value.props) props.children = clean(value.props.children as ReactNode);
    return cloneElement(value, props);
  };
  return specimenCode(clean(node)) ?? "";
}

/** Measurements describe browser CSS; they never apply the demonstrated effect. */
function ObservedSample({ children, configuration, read }: { children: ReactNode; configuration: string; read: (root: HTMLDivElement) => string }) {
  const root = useRef<HTMLDivElement>(null);
  const [result, setResult] = useState("Waiting for the rendered sample.");
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    let frameId = 0;
    const measure = () => setResult(read(element));
    const schedule = () => {
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(element);
    element.querySelectorAll("[data-learning-target], [data-learning-container]").forEach((target) => observer.observe(target));
    const events = ["pointerover", "pointerout", "focusin", "focusout"];
    for (const event of events) element.addEventListener(event, schedule);
    window.addEventListener("resize", schedule);
    measure();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frameId);
      for (const event of events) element.removeEventListener(event, schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [configuration, read]);
  return (
    <div ref={root} className={stack}>
      {children}
      <output className={note} data-learning-observation="">
        {result}
      </output>
    </div>
  );
}

function flexMarkup(args: LearningArgs) {
  return (
    <div dir={String(args.textDirection ?? "ltr")} className={`${frame} ${args.scene === "non-flex" ? "d:block" : "d:flex"} flex-direction:${args.flexDirection} writing-mode:${args.writingMode ?? "horizontal-tb"} gap:3 min-h:[200px] overflow:auto`} data-learning-target="">
      {[1, 2, 3].map((number) => (
        <div className={tile} key={number}>
          {number}
        </div>
      ))}
    </div>
  );
}

function readFlex(root: HTMLDivElement) {
  const target = root.querySelector<HTMLElement>("[data-learning-target]");
  if (!target) return "Sample unavailable.";
  const css = getComputedStyle(target);
  if (css.display !== "flex") return `Computed display: ${css.display}; flex-direction: ${css.flexDirection}. This parent is not a flex container; the direction does not rearrange its children.`;
  const row = css.flexDirection.startsWith("row");
  const vertical = css.writingMode.startsWith("vertical");
  let ends = row ? (vertical ? ["top", "bottom"] : ["left", "right"]) : vertical ? ["right", "left"] : ["top", "bottom"];
  if (row && css.direction === "rtl") ends = [...ends].reverse();
  if (css.flexDirection.endsWith("reverse")) ends = [...ends].reverse();
  return `Computed display: ${css.display}; flex-direction: ${css.flexDirection}. Main axis: ${ends.join(" → ")}; cross axis: ${row ? "block" : "inline"}. DOM order stays 1, 2, 3.`;
}

function flexScene(label: string, description: string, defaults: LearningArgs, context = false): LearningScene {
  return {
    label,
    note: description,
    defaults,
    parameters: { flexDirection: { label: "Flex direction", options: directions }, ...(context ? { textDirection: { label: "Text direction", options: ["ltr", "rtl"] }, writingMode: { label: "Writing mode", options: ["horizontal-tb", "vertical-rl"] } } : {}) },
    render: (args) => (
      <ObservedSample configuration={JSON.stringify(args)} read={readFlex}>
        {flexMarkup(args)}
      </ObservedSample>
    ),
    baseline: (args) => (
      <div className={stack}>
        <span className={note}>Row baseline · same writing context</span>
        {flexMarkup({ ...args, flexDirection: "row" })}
      </div>
    ),
    tokens: (args) => [args.scene === "non-flex" ? "d:block" : "d:flex", `flex-direction:${args.flexDirection}`, `writing-mode:${args.writingMode ?? "horizontal-tb"}`],
    code: (args) => snippet(flexMarkup(args)),
  };
}

function conditionMarkup(args: LearningArgs) {
  if (args.scene === "subject-state")
    return (
      <button type="button" className={`${learningControlClassName} text-color:teal-700@${args.conditionState}`} data-learning-target="">
        {args.conditionState === "hover" ? "Move the pointer over this button" : "Use Tab to focus this button"}
      </button>
    );
  if (args.scene === "target-hover")
    return (
      <ul className={`${frame} ${targetToken(args)} p:6 m:0 list-style-type:none d:grid gap:3`} data-learning-target="">
        <li className="p:2 border-width:1 border-style:solid border-color:neutral-500">First child</li>
        <li className="p:2 border-width:1 border-style:solid border-color:neutral-500">Second child</li>
      </ul>
    );
  if (args.scene === "group-state")
    return (
      <div data-css-group="" data-active={args.groupActive ? "" : undefined} className={frame} data-learning-container="">
        <div className={`${frame} ${groupTokens.join(" ")}`} data-learning-target="">
          The ancestor owns data-active; this child receives the styles.
        </div>
      </div>
    );
  return (
    <div data-css-group="" className={`${frame} p:6`} data-learning-container="">
      <button type="button" className={`${learningControlClassName} bg-color:red-500@group-hover@hover@md`} data-learning-target="">
        Both the ancestor and this button must be hovered at @md.
      </button>
    </div>
  );
}

function readCondition(root: HTMLDivElement) {
  const target = root.querySelector<HTMLElement>("[data-learning-target]");
  if (!target) return "Sample unavailable.";
  const css = getComputedStyle(target);
  const parent = root.querySelector<HTMLElement>("[data-css-group]");
  const children = [...target.querySelectorAll("li")];
  if (children.length) return `Parent hover: ${target.matches(":hover")}; child hover: ${children.map((child) => child.matches(":hover")).join(", ")}. Computed child colors: ${children.map((child) => getComputedStyle(child).color).join(" / ")}.`;
  if (parent && target.className.includes("@group-hover")) return `Ancestor hover: ${parent.matches(":hover")}; subject hover: ${target.matches(":hover")}; @md: ${matchMedia(`(min-width: ${DEFAULT_BREAKPOINTS.md})`).matches}. Computed background: ${css.backgroundColor}.`;
  if (parent) return `Ancestor data-active: ${parent.hasAttribute("data-active")}. Computed background: ${css.backgroundColor}; color: ${css.color}.`;
  return `Hover: ${target.matches(":hover")}; focus-visible: ${target.matches(":focus-visible")}. Computed color: ${css.color}.`;
}

function ConditionSample({ args }: { args: LearningArgs }) {
  const session = useLearning();
  return (
    <div className={stack}>
      {args.scene === "group-state" ? (
        <button type="button" className={learningControlClassName} aria-pressed={Boolean(args.groupActive)} onClick={() => session?.update((current) => ({ ...current, groupActive: !current.groupActive }))}>
          Toggle ancestor data-active
        </button>
      ) : null}
      <ObservedSample configuration={JSON.stringify(args)} read={readCondition}>
        {conditionMarkup(args)}
      </ObservedSample>
    </div>
  );
}

function conditionTokens(args: LearningArgs) {
  if (args.scene === "subject-state") return [`text-color:teal-700@${args.conditionState}`];
  if (args.scene === "target-hover") return [targetToken(args)];
  if (args.scene === "group-state") return groupTokens;
  return ["bg-color:red-500@group-hover@hover@md"];
}

function escapeAttribute(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function languageMarkup(language: string) {
  return `<html lang="${escapeAttribute(language)}">\n  <head><link rel="stylesheet" href="./generated.css"></head>\n  <body class="m:0 p:4">\n    <div lang="en" class="${frame} ${languageToken}" data-learning-language-target>Root language controls this padding; this local lang does not.</div>\n  </body>\n</html>`;
}

function RootLanguageSample({ args, rules }: { args: LearningArgs; rules: Record<string, string> }) {
  const session = useLearning();
  const iframe = useRef<HTMLIFrameElement>(null);
  const previousSource = useRef("");
  const [documentSource, setDocumentSource] = useState("");
  const [status, setStatus] = useState("Loading isolated document.");
  const themeState = JSON.stringify(session?.globals ?? {});
  useEffect(() => {
    const outer = document.documentElement;
    const refresh = () => {
      const computed = getComputedStyle(outer);
      const variables = Array.from(computed)
        .filter((name) => name.startsWith("--"))
        .map((name) => `${name}:${computed.getPropertyValue(name)};`)
        .join("");
      const attributes = ["data-css-appearance", "data-css-primary", "data-css-neutral"].map((name) => (outer.hasAttribute(name) ? ` ${name}="${escapeAttribute(outer.getAttribute(name) ?? "")}"` : "")).join("");
      const tokens = [...frame.split(/\s+/), languageToken, "m:0", "p:4"];
      const missing = tokens.filter((token) => !rules[token]);
      if (missing.length) {
        previousSource.current = "";
        setDocumentSource("");
        setStatus(`Sample unavailable: generated CSS is missing for ${missing.join(", ")}.`);
        return;
      }
      const css = [...new Set(tokens)]
        .map((token) => rules[token])
        .join("\n")
        .replaceAll(/<\/style/gi, "<\\/style");
      const markup = languageMarkup(String(args.rootLanguage))
        .replace("<html ", `<html${attributes} style="${escapeAttribute(`${variables}font-size:${computed.fontSize};font-family:${computed.fontFamily};`)}" `)
        .replace('<link rel="stylesheet" href="./generated.css">', `<style>${css}</style>`);
      const nextSource = `<!doctype html>${markup}`;
      if (previousSource.current !== nextSource) {
        previousSource.current = nextSource;
        setStatus("Loading isolated document.");
        setDocumentSource(nextSource);
      }
    };
    const observer = new MutationObserver(refresh);
    observer.observe(outer, { attributes: true, attributeFilter: ["data-css-appearance", "data-css-primary", "data-css-neutral", "style", "class"] });
    refresh();
    return () => observer.disconnect();
  }, [args.rootLanguage, rules, themeState]);
  const measure = () => {
    const doc = iframe.current?.contentDocument;
    const target = doc?.querySelector<HTMLElement>("[data-learning-language-target]");
    if (!doc || !target || !iframe.current?.contentWindow) {
      setStatus("Isolated sample failed to load. The usage code remains available below.");
      return;
    }
    if (doc.documentElement.lang !== args.rootLanguage) return;
    setStatus(`Isolated html lang: ${doc.documentElement.lang}; exact tag match: ${doc.documentElement.lang.toLowerCase() === "zh-cn"}; computed padding: ${iframe.current.contentWindow.getComputedStyle(target).padding}. Outer document language is unchanged.`);
  };
  return (
    <div className={stack}>
      {documentSource ? <iframe ref={iframe} title="Isolated root language sample" className="w:100% h:[180px] border-width:0" srcDoc={documentSource} sandbox="allow-same-origin" onLoad={measure} onError={() => setStatus("Isolated sample failed to load. The usage code remains available below.")} /> : null}
      <output className={note} data-learning-language-status="">
        {status}
      </output>
    </div>
  );
}

function responsiveMarkup(args: LearningArgs) {
  if (args.scene === "range")
    return (
      <div className={`${frame} min-h:[96px]`}>
        <div className="d:none d:flex@md@max-lg" data-learning-target="">
          Visible from @md through the @lg boundary.
        </div>
      </div>
    );
  if (args.scene === "arbitrary")
    return (
      <div className={`${frame} bg-color:primary-900@min-[600px] text-color:primary-100@min-[600px]`} data-learning-target="">
        The viewport condition starts at 600px.
      </div>
    );
  const items = (
    <>
      {[1, 2, 3].map((number) => (
        <div key={number} className={tile}>
          {number}
        </div>
      ))}
    </>
  );
  if (args.scene === "container")
    return (
      <div className={`${frame} container-type:inline-size ${containerWidthToken(args)}`} data-learning-container="">
        <div className="d:flex flex-direction:column flex-direction:row@container-sm gap:3" data-learning-target="">
          {items}
        </div>
      </div>
    );
  return (
    <div className={`${frame} d:flex flex-direction:column flex-direction:row@${args.breakpoint} gap:3`} data-learning-target="">
      {items}
    </div>
  );
}

function readResponsive(root: HTMLDivElement) {
  const target = root.querySelector<HTMLElement>("[data-learning-target]");
  if (!target) return "Sample unavailable.";
  const css = getComputedStyle(target);
  const viewport = `Preview viewport: ${window.innerWidth}px`;
  const container = root.querySelector<HTMLElement>("[data-learning-container]");
  if (container) {
    const box = getComputedStyle(container);
    const size = container.getBoundingClientRect().width - [box.paddingLeft, box.paddingRight, box.borderLeftWidth, box.borderRightWidth].reduce((sum, value) => sum + Number.parseFloat(value), 0);
    const threshold = Number.parseFloat(DEFAULT_CONTAINERS.sm) * Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
    const requested = /w:\[(\d+)px\]/.exec(container.className)?.[1];
    return `${viewport}; requested container: ${requested}px; actual query content box: ${size.toFixed(1)}px; @container-sm: ${DEFAULT_CONTAINERS.sm} (${threshold.toFixed(1)}px). Computed flex-direction: ${css.flexDirection}; condition ${css.flexDirection === "row" ? "matched" : "not matched"}${size < Number(requested) ? "; available width and padding limit the query size" : ""}.`;
  }
  const breakpoint = /flex-direction:row@(\w+)/.exec(target.className)?.[1];
  const query = breakpoint ? `(min-width: ${DEFAULT_BREAKPOINTS[breakpoint]})` : target.className.includes("@max-lg") ? `(min-width: ${DEFAULT_BREAKPOINTS.md}) and (max-width: ${DEFAULT_BREAKPOINTS.lg})` : "(min-width: 600px)";
  return `${viewport}; ${query}: ${matchMedia(query).matches}. Computed display: ${css.display}; flex-direction: ${css.flexDirection}; background: ${css.backgroundColor}.`;
}

function responsiveTokens(args: LearningArgs) {
  if (args.scene === "container") return ["container-type:inline-size", containerWidthToken(args), "flex-direction:column", "flex-direction:row@container-sm"];
  if (args.scene === "range") return ["d:none", "d:flex@md@max-lg"];
  if (args.scene === "arbitrary") return ["bg-color:primary-900@min-[600px]", "text-color:primary-100@min-[600px]"];
  return ["d:flex", "flex-direction:column", `flex-direction:row@${args.breakpoint}`];
}

function animationMarkup(args: LearningArgs, baseline = false) {
  return (
    <div className={`${frame} d:grid place-items:center min-h:[96px]`}>
      <div data-learning-target={baseline ? undefined : ""} data-learning-motion="" className={`${tile} ${motion} ${baseline ? "animation-duration:1000" : durationToken(args)}${args.animationPaused ? " animation-play:paused!" : ""}`}>
        ↗
      </div>
    </div>
  );
}

function readAnimation(root: HTMLDivElement) {
  const target = root.querySelector<HTMLElement>("[data-learning-target]");
  if (!target) return "Sample unavailable.";
  const css = getComputedStyle(target);
  return `Computed animation: ${css.animationName}; duration: ${css.animationDuration}; timing: ${css.animationTimingFunction}; iterations: ${css.animationIterationCount}; play state: ${css.animationPlayState}.`;
}

function AnimationSample({ args }: { args: LearningArgs }) {
  const session = useLearning();
  const [run, setRun] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [supported, setSupported] = useState(true);
  useEffect(() => setSupported(CSS.supports("animation-duration", args.durationValue === "two-seconds" ? "2s" : args.durationValue === "auto" ? "auto" : `${args.durationValue}ms`)), [args.durationValue]);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const status = !supported
    ? "This browser does not support this duration value. Any motion shown is the animation shorthand fallback, not this duration."
    : reduced
      ? "System reduced motion: previews stay paused."
      : args.animationPaused
        ? "Paused by you."
        : args.durationValue === "auto" || args.durationValue === "0"
          ? "This time-based animation has zero duration; no motion is visible."
          : "Playing. Both samples use the same spin keyframes and linear timing.";
  return (
    <div className={stack}>
      <div className="d:flex gap:3">
        <button type="button" className={learningControlClassName} aria-pressed={Boolean(args.animationPaused)} onClick={() => session?.update((current) => ({ ...current, animationPaused: !current.animationPaused }))}>
          {args.animationPaused ? "Continue" : "Pause"}
        </button>
        <button
          type="button"
          className={learningControlClassName}
          onClick={() => {
            session?.update({ animationPaused: false });
            setRun((value) => value + 1);
          }}
        >
          Start again
        </button>
      </div>
      <ObservedSample configuration={`${JSON.stringify(args)}-${session?.resetRevision ?? 0}-${run}-${reduced}`} read={readAnimation}>
        <div className="d:flex flex-wrap:wrap gap:3" key={`${args.scene}-${args.durationValue}-${session?.resetRevision ?? 0}-${run}`}>
          <div className={stack}>
            <span className={note}>Current duration</span>
            {animationMarkup(args)}
          </div>
          <div className={stack}>
            <span className={note}>1000ms baseline</span>
            {animationMarkup(args, true)}
          </div>
        </div>
      </ObservedSample>
      <output className={note} aria-live="polite" data-learning-motion-status="">
        {status}
      </output>
    </div>
  );
}

export function contextualDefinition(category: string, property: string, rules: Record<string, string> = {}): LearningDefinition | undefined {
  if (category === "flexbox" && property === "flex-direction")
    return {
      id: "standard-flexbox--flex-direction",
      defaultScene: "direction",
      rules,
      scenes: {
        direction: flexScene("Direction", "Change the parent’s flex-direction. The child DOM order remains 1, 2, 3.", { flexDirection: "row" }),
        "writing-context": flexScene("Writing context", "row follows the inline axis; column follows the block axis. Direction belongs only to this sample.", { flexDirection: "row", textDirection: "rtl", writingMode: "horizontal-tb" }, true),
        "non-flex": flexScene("Without a flex parent", "A flex-direction declaration needs a flex container to affect layout.", { flexDirection: "row" }),
      },
      applyToken: (token) => (directions.some((value) => token === `flex-direction:${value}`) ? { scene: "direction", flexDirection: token.slice("flex-direction:".length) } : null),
    };
  if (category === "bases" && property === "condition") {
    const standard = { render: (args: LearningArgs) => <ConditionSample args={args} />, tokens: conditionTokens, code: (args: LearningArgs) => snippet(conditionMarkup(args)) };
    return {
      id: "standard-bases--condition",
      defaultScene: "subject-state",
      rules,
      scenes: {
        "subject-state": { ...standard, label: "Subject state", note: "Use a real pointer for hover, or Tab for focus-visible. The native state owns the effect.", defaults: { conditionState: "hover" }, parameters: { conditionState: { label: "Condition state", options: ["hover", "focus-visible"] } } },
        "target-hover": { ...standard, label: "Who owns hover?", note: "Point at the list’s empty padding, then either child. Child hover colors only that child; subject hover colors both.", defaults: { targetOwner: "child" }, parameters: { targetOwner: { label: "Hover owner", options: ["child", "subject"] } } },
        "group-state": { ...standard, label: "Ancestor state", note: "The ancestor carries data-css-group and data-active. Only CSS applies the child’s colors.", defaults: { groupActive: false }, parameters: { groupActive: { label: "Ancestor active", options: [false, true] } } },
        combined: { ...standard, label: "Combined conditions", note: "All three conditions must match: ancestor hover, subject hover and the preview viewport at @md or wider.", defaults: {} },
        "root-language": {
          label: "Root language",
          note: "Language conditions match the complete html language tag, ignoring ASCII case. A local lang attribute does not replace the root.",
          defaults: { rootLanguage: "zh-CN" },
          parameters: { rootLanguage: { label: "Root language", options: ["zh-CN", "zh-cn", "zh", "zh-Hans", "en"] } },
          render: (args) => <RootLanguageSample args={args} rules={rules} />,
          tokens: () => [languageToken],
          code: (args) => languageMarkup(String(args.rootLanguage)).replace(" data-learning-language-target", ""),
        },
      },
    };
  }
  if (category === "bases" && property === "responsive") {
    const standard = {
      render: (args: LearningArgs) => (
        <ObservedSample configuration={JSON.stringify(args)} read={readResponsive}>
          {responsiveMarkup(args)}
        </ObservedSample>
      ),
      tokens: responsiveTokens,
      code: (args: LearningArgs) => snippet(responsiveMarkup(args)),
    };
    return {
      id: "standard-bases--responsive",
      defaultScene: "viewport",
      rules,
      scenes: {
        viewport: { ...standard, label: "Viewport breakpoint", note: "Use Storybook Viewport or resize the standalone preview. The whole preview viewport drives this condition.", defaults: { breakpoint: "md" }, parameters: { breakpoint: { label: "Breakpoint", options: Object.keys(DEFAULT_BREAKPOINTS) } } },
        range: { ...standard, label: "Inclusive range", note: `@md@max-lg includes both ${DEFAULT_BREAKPOINTS.md} and ${DEFAULT_BREAKPOINTS.lg}. It is hidden outside that range.`, defaults: {} },
        arbitrary: { ...standard, label: "Exact breakpoint", note: "This fixed example uses @min-[600px]; the condition begins at exactly 600px.", defaults: {} },
        container: {
          ...standard,
          label: "Container query",
          note: `The nearest query container, not the viewport, must reach ${DEFAULT_CONTAINERS.sm}. Available width can constrain the requested size.`,
          defaults: { containerWidth: 320 },
          parameters: { containerWidth: { label: "Requested container width", options: [320, 440] } },
        },
      },
    };
  }
  if (category === "animations" && property === "animation-duration") {
    const standard = { render: (args: LearningArgs) => <AnimationSample args={args} />, tokens: (args: LearningArgs) => [...motion.split(" "), durationToken(args), ...(args.animationPaused ? ["animation-play:paused!"] : [])], code: (args: LearningArgs) => snippet(animationMarkup(args)) };
    const playback = { animationPaused: { label: "Paused", options: [false, true] } };
    return {
      id: "standard-animations--animation-duration",
      defaultScene: "milliseconds",
      rules,
      scenes: {
        milliseconds: {
          ...standard,
          label: "Milliseconds",
          note: "Bare duration values emit milliseconds. The comparison keeps its keyframes, easing and iteration count fixed.",
          defaults: { durationValue: "1000", animationPaused: false },
          parameters: { durationValue: { label: "Duration in milliseconds", options: durations }, ...playback },
        },
        "exact-time": { ...standard, label: "Exact CSS time", note: "The two-seconds option maps to animation-duration:[2s]. Both forms express a duration, not a delay.", defaults: { durationValue: "two-seconds", animationPaused: false }, parameters: playback },
        "auto-time": { ...standard, label: "Auto on a time timeline", note: "On this ordinary time-based timeline, auto behaves as zero duration. Scroll and view progress timelines have different semantics.", defaults: { durationValue: "auto", animationPaused: false }, parameters: playback },
      },
      applyToken: (token) => {
        const value = token.replace(/^animation-duration:/, "");
        if (token === "animation-duration:[2s]") return { scene: "exact-time", durationValue: "two-seconds", animationPaused: false };
        if (token === "animation-duration:auto") return { scene: "auto-time", durationValue: "auto", animationPaused: false };
        return token.startsWith("animation-duration:") && durations.includes(value) ? { scene: "milliseconds", durationValue: value, animationPaused: false } : null;
      },
    };
  }
  return undefined;
}
