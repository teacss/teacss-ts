import { CopyButton, type LearningArgs, type LearningDefinition, type LearningScene, LearningSession, LearningWorkbench, learningStoryParameters, useLearning } from "@teacss/storybooks/learning";
import { isValidElement, type ReactNode, useId } from "react";
import { Specimen, type SpecimenProps } from "../../packages-integrations/storybooks/src/Specimen";
import { specimenCode } from "../../packages-integrations/storybooks/src/specimen-code";
import { VariantGrid, type VariantGridRow } from "../../packages-integrations/storybooks/src/VariantGrid";
import { SYNTAX_THEME_CLASS_NAME } from "../concepts/syntax/syntaxColors";
import { TokenText } from "../concepts/syntax/TokenText";

export function officialSpecimen(node: ReactNode): SpecimenProps | undefined {
  if (!isValidElement<{ children?: ReactNode }>(node)) return;
  if (node.type === Specimen) return node.props as SpecimenProps;
  const children = Array.isArray(node.props.children) ? node.props.children : [node.props.children];
  return children.map(officialSpecimen).find(Boolean);
}

export function officialTokens(node: ReactNode): string[] {
  if (Array.isArray(node)) return node.flatMap(officialTokens);
  if (!isValidElement<{ className?: string; children?: ReactNode }>(node)) return [];
  return [...(typeof node.props.className === "string" ? node.props.className.split(/\s+/u).filter(Boolean) : []), ...officialTokens(node.props.children)];
}

/** A private React component name is not a consumer example. Keep it in the gallery. */
export function portableOfficialCode(code: string | undefined): string | undefined {
  if (!code) return;
  if (/\bon[A-Z]\w*=\{[\w$.]+\}/u.test(code)) return;
  const componentNames = [...code.matchAll(/<([A-Z][\w]*)\b/gu)].map((match) => match[1]);
  if (componentNames.some((name) => !name.endsWith("Icon"))) return;
  const icons = [...new Set(componentNames)];
  return icons.length ? `import { ${icons.join(", ")} } from "lucide-react";\n\n${code}` : code;
}

/** Each class of the page and one sentence that says when to use it, from the page's `.usage.json`. */
export type OfficialUsage = Record<string, string>;

const CELL = "border-color:neutral-500 white-space:normal";

function OfficialClasses({ usage }: { usage: OfficialUsage }) {
  const heading = useId();
  return (
    <section aria-labelledby={heading} className={`${SYNTAX_THEME_CLASS_NAME} d:flex flex-direction:column gap:4 min-w:0`}>
      <h2 id={heading} data-doc-heading="" className="d:flex ali:center gap:4 m:0 min-w:0 heading-3x text-color:neutral-950">
        Classes
        <span aria-hidden="true" className="flex:1 border-u-width:1 border-color:neutral-500" />
      </h2>
      <div className="material-surface overflow:hidden">
        <table className="table" data-official-classes="">
          <thead>
            <tr className="table-row">
              <th className={`${CELL} w:[40%]`} scope="col">
                Class
              </th>
              <th className={CELL} scope="col">
                When to use
              </th>
            </tr>
          </thead>
          <tbody className="table-body">
            {Object.entries(usage).map(([name, sentence]) => (
              <tr className="table-row" key={name}>
                <th className={`${CELL} font-weight:4x`} scope="row">
                  <span className="d:flex flex-wrap:wrap ali:center gap:2 min-w:0">
                    <code className="label-2x-mono text-color:neutral-950 overflow-wrap:anywhere min-w:0">
                      <TokenText token={name} />
                    </code>
                    <CopyButton text={name} label="Copy class" />
                  </span>
                </th>
                <td className={`${CELL} prose-2x text-color:neutral-900`}>{sentence}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function OfficialContent({ rows, keys, usage, title }: { rows: VariantGridRow[]; keys: readonly (string | null)[]; usage: OfficialUsage; title: string }) {
  const session = useLearning();
  let index = 0;
  const displayed = rows.map((row) => ({
    ...row,
    specimens: row.specimens.map((specimen) => {
      const key = keys[index++];
      return session && key === session.args.scene ? (
        <p key={key} className="m:0 font-size:[14px] text-color:neutral-900">
          <a href="#learning-example" className="decoration-line:underline">
            This example is shown in Try it above.
          </a>
        </p>
      ) : (
        specimen
      );
    }),
  }));
  return (
    <VariantGrid
      rows={displayed}
      title={title}
      workbench={
        <>
          <OfficialClasses usage={usage} />
          {session ? <LearningWorkbench /> : null}
        </>
      }
    />
  );
}

/** Explicit scene keys live in each story; rows and React nodes never become Args. */
export function officialStory(id: string, rows: VariantGridRow[], keys: readonly (string | null)[], usage: OfficialUsage, title: string, overrides: Record<string, Partial<Pick<LearningScene, "code" | "tokens">>> = {}) {
  const specimens = rows.flatMap((row) => row.specimens);
  if (specimens.length !== keys.length) throw new Error(`Official scene manifest is stale: ${id}`);
  const scenes: LearningDefinition["scenes"] = {};
  specimens.forEach((node, index) => {
    const key = keys[index];
    if (key === null) return;
    const specimen = officialSpecimen(node);
    const override = key ? overrides[key] : undefined;
    const code = override?.code ?? (specimen?.code ? portableOfficialCode(specimenCode(specimen.children, { preserveLayout: true })) : undefined);
    if (!specimen || !code || !key || scenes[key]) throw new Error(`Invalid Official scene ${id}/${key}`);
    scenes[key] = { label: key.replaceAll("-", " "), note: specimen.caption ?? title, defaults: {}, render: () => specimen.children, tokens: () => [...new Set(officialTokens(specimen.children))], code: typeof code === "function" ? code : () => code, ...override };
  });
  const defaultScene = Object.keys(scenes)[0];
  if (!defaultScene) return { parameters: { teacssLearning: { controls: false, code: false, interactions: false }, controls: { disable: true }, docs: { codePanel: false } }, render: () => <OfficialContent rows={rows} keys={keys} usage={usage} title={title} /> };
  const definition: LearningDefinition = { id, defaultScene, scenes };
  return {
    ...learningStoryParameters(definition),
    render: (args: LearningArgs) => (
      <LearningSession definition={definition} args={args}>
        <OfficialContent rows={rows} keys={keys} usage={usage} title={title} />
      </LearningSession>
    ),
  };
}
