import type { ReactElement, ReactNode } from "react";
import { CodePanel } from "./CodePanel";

export interface SpecimenProps {
  /** Caption above the demo. The first ` — ` separates its value from its description. */
  caption?: string;
  children?: ReactNode;
  /** Example snippet shown under the demo. Implies a framed specimen. */
  code?: string;
  /** Draw the specimen frame even when there is no snippet. */
  framed?: boolean;
}

export function Specimen({ caption, children, code, framed = false }: SpecimenProps): ReactElement {
  const carded = framed || code !== undefined;
  // Only the first separator divides the value from the description.
  const [value, ...rest] = caption?.split(" — ") ?? [];
  const description = rest.join(" — ");

  return (
    <div className="d:flex flex-direction:column gap:2 align-items:start min-w:0 max-w:100%">
      <div className={carded ? "d:flex flex-direction:column align-self:stretch min-w:0 max-w:100% overflow:hidden rd:$radius-6x border-width:1 border-color:$color-border bg-color:$color-background" : "d:flex flex-direction:column gap:2 align-items:start min-w:0 max-w:100% align-self:stretch"}>
        {value && (
          <p className={`d:flex flex-wrap:wrap gap:1 align-items:baseline m:0 min-w:0 ${carded ? "border-b-width:1 border-color:$color-border p-y:2.5 p-x:[min(1rem,4%)]" : ""}`}>
            <span className={`rd:$radius-2x p-y:0.5 p-x:1.5 text-color:$color-foreground font-family:mono font-size:1x line-height:1.5 overflow-wrap:anywhere ${carded ? "bg-color:$color-primary-background" : "bg-color:$color-neutral-background"}`}>{value}</span>
            {description && <span className="text-color:$color-neutral font-size:2x line-height:2x overflow-wrap:anywhere">{description}</span>}
          </p>
        )}
        <div className={`d:flex flex-wrap:wrap align-items:center min-h:7 min-w:0 ${carded ? "gap:3 justify-content:center p-y:4 p-y:8@sm p-x:[min(1rem,4%)] p-x:[min(2rem,4%)]@sm" : "gap:2 align-self:stretch"}`}>{children}</div>
        {code !== undefined && (
          <div className="border-t-width:1 border-color:$color-border min-w:0">
            <CodePanel code={code} />
          </div>
        )}
      </div>
    </div>
  );
}
