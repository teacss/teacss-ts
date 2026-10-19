import type { ReactElement, ReactNode } from "react";
import { CodePanel } from "./CodePanel";

export interface SpecimenProps {
  /** Plain caption, or a code value and description separated by the first ` — `. */
  caption?: string;
  /** Override the delimiter convention for prose or a standalone code value. */
  captionKind?: "code" | "text";
  children?: ReactNode;
  /** Example snippet shown under the demo. Implies a framed specimen. */
  code?: string;
  /** Draw the specimen frame even when there is no snippet. */
  framed?: boolean;
}

export function Specimen({ caption, captionKind, children, code, framed = false }: SpecimenProps): ReactElement {
  const carded = framed || code !== undefined;
  const codeCaption = captionKind ? captionKind === "code" : caption?.includes(" — ");
  const [value, ...rest] = codeCaption ? (caption?.split(" — ") ?? []) : [];
  const description = codeCaption ? rest.join(" — ") : caption;

  return (
    <div className="d:flex flex-direction:column gap:2 ali:start min-w:0 max-w:100%">
      <div className={carded ? "d:flex flex-direction:column als:stretch min-w:0 max-w:100% material-surface" : "d:flex flex-direction:column gap:2 ali:start min-w:0 max-w:100% als:stretch"}>
        {caption && (
          <p className={`d:flex flex-wrap:wrap gap:1 ali:baseline m:0 min-w:0 ${carded ? "border-b-width:1 border-color:neutral-500 p:4" : ""}`}>
            {value && <span className={`rd:1x p-y:0.5 p-x:1.5 text-color:neutral-950 font-family:mono font-size:1x line-height:2x overflow-wrap:anywhere ${carded ? "bg-color:neutral-200" : "bg-color:neutral-150"}`}>{value}</span>}
            {description && <span className="font-family:sans text-color:neutral-900 font-size:3x font-size:2x@sm line-height:4x line-height:3x@sm overflow-wrap:anywhere">{description}</span>}
          </p>
        )}
        <div className={`d:flex flex-wrap:wrap ali:center min-h:7 min-w:0 ${carded ? "gap:4 juc:center p:4" : "gap:2 als:stretch"}`}>{children}</div>
        {code !== undefined && (
          <div className="border-t-width:1 border-color:neutral-500 min-w:0 rd-n:[max(0px,calc(var(--radius-4x)-1px))]">
            <CodePanel code={code} />
          </div>
        )}
      </div>
    </div>
  );
}
