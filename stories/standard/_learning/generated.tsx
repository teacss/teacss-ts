import { type LearningArgs, type LearningDefinition } from "@teacss/storybooks/learning";
import { type CSSProperties } from "react";

export type LearningChoice = { key: string; token: string };
const childStyle: CSSProperties = { padding: 8, background: "var(--color-primary-300)", border: "1px solid var(--color-primary-500)", minWidth: 32 };
export const generatedSceneCandidates = {
  motion: ["animation:spin", "animation-duration:1000", "animation-timing:linear", "animation-iteration:infinite", "animation-play:paused!@motion-reduce", "transition-property:transform", "transition-duration:300", "translate-y:-2@hover"],
  inset: { container: "pos:relative", target: "pos:absolute" },
};

function subject(category: string, property: string, token: string, declarations: string) {
  const cssProperties = declarations.split(";").flatMap((declaration) => (declaration.includes(":") ? [declaration.slice(0, declaration.indexOf(":")).trim()] : []));
  function styles(input: CSSProperties): CSSProperties {
    const result = { ...input } as Record<string, unknown>;
    for (const name of cssProperties) {
      const key = name.replace(/-([a-z])/g, (_all, letter) => letter.toUpperCase());
      delete result[key];
      if (name.startsWith("background")) delete result.background;
      if (name.startsWith("border")) delete result.border;
      if (name.startsWith("font")) delete result.font;
    }
    return result as CSSProperties;
  }
  const attrs = { className: token, "data-learning-target": "" };
  const items = [1, 2, 3].map((item) => (
    <span key={item} style={childStyle}>
      {item}
    </span>
  ));
  if (category === "spacing" && property === "inset")
    return (
      <div style={{ padding: "72px", background: "var(--color-neutral-200)" }}>
        <div className={generatedSceneCandidates.inset.container} style={{ minHeight: 160, outline: "1px dashed var(--color-neutral-600)" }}>
          <div {...attrs} className={`${generatedSceneCandidates.inset.target} ${token}`} style={{ width: 64, minHeight: 64, padding: 4, background: "var(--color-primary-200)", overflowWrap: "anywhere" }}>
            Target
          </div>
        </div>
      </div>
    );
  if (category === "tables")
    return (
      <table {...attrs} style={styles({ width: "100%", borderSpacing: 8 })}>
        <tbody>
          <tr>
            <th>Item</th>
            <th>Value</th>
          </tr>
          <tr>
            <td>First</td>
            <td>42</td>
          </tr>
          <tr>
            <td>Second</td>
            <td>84</td>
          </tr>
        </tbody>
      </table>
    );
  if (["svgs", "graphics"].includes(category))
    return (
      <svg width="240" height="120" viewBox="0 0 240 120" style={{ maxWidth: "100%" }} aria-label="SVG sample">
        <path {...attrs} d="M20 90 L80 20 L140 90 Z" stroke="currentColor" strokeWidth="3" fill="var(--color-primary-500)" />
        <circle cx="190" cy="60" r="30" fill="var(--color-neutral-400)" />
      </svg>
    );
  if (["flexbox", "grids", "alignments", "gutters", "dividers", "layouts"].includes(category)) {
    const grid = category === "grids" || property.includes("items") || property.includes("grid");
    const child = /(?:self|grow|shrink|basis|order|column-start|column-end|row-start|row-end|grid-area)/.test(property);
    const container = styles({ display: grid ? "grid" : "flex", gridTemplateColumns: grid ? "repeat(3,minmax(0,1fr))" : undefined, minHeight: 120, gap: 8, alignItems: "start" });
    if (child)
      return (
        <div style={{ ...container, display: grid ? "grid" : "flex" }}>
          <span style={childStyle}>1</span>
          <span {...attrs} style={styles(childStyle)}>
            2 · target
          </span>
          <span style={childStyle}>3</span>
        </div>
      );
    return (
      <div {...attrs} style={container}>
        {items}
      </div>
    );
  }
  if (category === "contents")
    return (
      <div style={{ counterReset: "item", padding: 12 }}>
        <style>{`.learning-content-target::before { content: "Example: "; }`}</style>
        <p {...attrs} className={`${token} learning-content-target`} style={styles({ counterIncrement: "item" })}>
          Generated content appears on a pseudo-element; counters need a matching reset and increment.
        </p>
      </div>
    );
  if (category === "bases" && property === "variable") {
    const definition = token.startsWith("$");
    const consumer = token === "$gap:1rem" ? "p:$gap" : token === "$brand:$color-primary-900" ? "bg-color:$brand" : token === "$x:$gap" ? "w:$x" : token;
    const parent = definition ? `${token === "$x:$gap" ? "$gap:1rem " : ""}${token}` : "$gap:1rem";
    const instruction = definition ? `${parent} defines the parent variable. The child consumes it with ${consumer}.` : `The parent defines $gap:1rem. The child consumes it with ${consumer}.`;
    return (
      <div className={parent} data-learning-target={definition ? "" : undefined} style={{ display: "flow-root", padding: 16, background: "var(--color-neutral-200)" }}>
        <p style={{ margin: "0 0 16px", fontSize: 14, lineHeight: 1.5 }}>{instruction}</p>
        <div className={consumer} data-learning-target={definition ? undefined : ""} style={{ minHeight: 48, background: consumer === "bg-color:$brand" ? undefined : "var(--color-primary-300)", outline: "1px solid var(--color-neutral-600)" }}>
          <div style={{ height: 16, background: "var(--color-neutral-100)", border: "1px solid var(--color-neutral-600)" }} />
        </div>
      </div>
    );
  }
  if (["fonts", "typography", "decorations", "wrapping", "speech", "publishing"].includes(category))
    return (
      <article {...attrs} style={styles({ maxWidth: "100%", width: 320, minHeight: 112, fontSize: 16, lineHeight: 1.6, padding: 8 })}>
        TeaCSS lets the browser shape real text. 中文文本、标点与换行。
        <br />A longer sentence makes wrapping, spacing and paragraph layout visible.
      </article>
    );
  if (["scrolling", "scrollbars", "overflows"].includes(category))
    return (
      <div {...attrs} style={styles({ maxWidth: "100%", width: 320, height: 128, overflow: "auto", border: "1px solid var(--color-neutral-500)" })}>
        <div style={{ minWidth: 400, minHeight: 280, padding: 16, background: "linear-gradient(var(--color-primary-200),var(--color-primary-500))" }}>Scroll this sample to inspect the target’s behavior.</div>
      </div>
    );
  if (["animations", "transitions", "motions"].includes(category)) {
    const animation = category === "animations";
    const base = animation ? generatedSceneCandidates.motion.filter((name) => name.startsWith("animation") && !cssProperties.some((key) => name.startsWith(`${key}:`))) : generatedSceneCandidates.motion.filter((name) => !name.startsWith("animation") && !cssProperties.some((key) => name.startsWith(`${key}:`)));
    return (
      <div style={{ minHeight: 128, display: "grid", placeItems: "center", overflow: "hidden" }}>
        <div {...attrs} className={[...base, token].join(" ")} style={styles({ width: 96, height: 64, display: "grid", placeItems: "center", background: "var(--color-primary-400)" })}>
          {animation ? "Motion" : "Hover me"}
        </div>
      </div>
    );
  }
  if (category === "adjustments" || category === "navigations")
    return (
      <button {...attrs} type="button" style={styles({ minHeight: 48, padding: 12, border: "1px solid var(--color-primary-500)", background: "var(--color-primary-200)" })}>
        Focus or activate this native button
      </button>
    );
  return (
    <div style={{ minHeight: 144, padding: 16, position: "relative", transform: "translateZ(0)", background: "repeating-linear-gradient(45deg,var(--color-neutral-200) 0 10px,var(--color-neutral-300) 10px 20px)", overflow: "hidden" }}>
      <div {...attrs} style={styles({ width: 180, maxWidth: "100%", minHeight: 88, padding: 12, background: "var(--color-primary-300)", border: "1px solid var(--color-primary-600)" })}>
        Target surface
        <br />
        TeaCSS
      </div>
    </div>
  );
}

export function generatedLearningDefinition(category: string, property: string, choices: readonly LearningChoice[]): LearningDefinition | undefined {
  if (!choices.length) return undefined;
  const resolve = (args: LearningArgs) => choices.find((choice) => choice.key === args.choice) ?? choices[0];
  return {
    id: `standard-${category}--${property}`,
    defaultScene: "values",
    scenes: {
      values: {
        label: "Compare values",
        note:
          category === "bases" && property === "variable"
            ? "Choose a variable definition or consumer. Definitions live on the parent; the child shows the consuming property. Computed styles report the selected definition or the child’s spacing."
            : category === "spacing" && property === "inset"
              ? "The dashed box is the relative containing block. The absolute target moves with the chosen inset; the surrounding gutter keeps negative offsets visible."
              : "Choose a value and inspect its generated CSS. Some values need the prerequisites or combinations shown in More examples.",
        defaults: { choice: choices[0].key },
        parameters: { choice: { label: "Example value", options: choices.map((choice) => choice.key), labels: Object.fromEntries(choices.map((choice) => [choice.key, choice.token])) } },
        render: (args, definition) => {
          const choice = resolve(args);
          return subject(category, property, choice.token, definition?.declarations?.[choice.token] ?? "");
        },
        tokens: (args) => {
          const token = resolve(args).token;
          if (category === "bases" && property === "variable") {
            if (token === "$gap:1rem") return [token, "p:$gap"];
            if (token === "$brand:$color-primary-900") return [token, "bg-color:$brand"];
            if (token === "$x:$gap") return ["$gap:1rem", token, "w:$x"];
            return ["$gap:1rem", token];
          }
          return [...(["animations", "transitions", "motions"].includes(category) ? generatedSceneCandidates.motion : category === "spacing" && property === "inset" ? Object.values(generatedSceneCandidates.inset) : []), token];
        },
        properties:
          category === "bases" && property === "variable"
            ? (args) => {
                const token = resolve(args).token;
                if (token === "$gap:1rem") return ["--gap"];
                if (token === "$brand:$color-primary-900") return ["--brand"];
                if (token === "$x:$gap") return ["--gap", "--x"];
                return ["--gap", token.startsWith("m:") ? "margin" : token.startsWith("p:") ? "padding" : "width"];
              }
            : undefined,
      },
    },
    applyToken: (token): LearningArgs | null => {
      const choice = choices.find((item) => item.token === token);
      return choice ? { scene: "values", choice: choice.key } : null;
    },
  };
}
