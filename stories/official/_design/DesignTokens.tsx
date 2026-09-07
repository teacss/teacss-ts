import type { CSSProperties } from "react";
import { type DesignTokenGroup, designStyle } from "./tokens";

export function DesignTokens({ group }: { group: DesignTokenGroup }) {
  return (
    <dl className="d:grid grid-columns:[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap:3 m:0 w:100% text-color:$color-foreground" style={designStyle}>
      {group.tokens.map(({ name, value, use }) => {
        const preview: CSSProperties = group.kind === "color" ? { backgroundColor: `var(--${name})` } : group.kind === "radius" ? { borderRadius: `var(--${name})` } : { boxShadow: `var(--${name})` };
        return (
          <div className="vstack gap:2 p:4 border-width:1 border-color:$color-border rd:$radius-md min-w:0" key={name}>
            {group.kind !== "metric" && <span aria-hidden="true" className="d:block w:12 h:12 border-width:1 border-color:$color-border bg-color:$color-card" style={preview} />}
            <dt className="font-family:mono font-size:2x overflow-wrap:anywhere">--{name}</dt>
            <dd className="m:0 text-caption text-color:$color-muted-foreground overflow-wrap:anywhere">{use}</dd>
            <dd className="m:0 font-family:mono font-size:1x overflow-wrap:anywhere">{value}</dd>
          </div>
        );
      })}
    </dl>
  );
}

export function DesignExamples() {
  return (
    <div className="vstack gap:6 w:100% min-w:0 text-color:$color-foreground" style={designStyle}>
      <div className="d:grid grid-columns:[repeat(auto-fit,minmax(min(100%,16rem),1fr))] gap:3">
        <div className="alert bg-color:$color-info-background text-color:$color-info-foreground border-color:$color-info-border">Information — Your changes are saved locally.</div>
        <div className="alert bg-color:$color-success-background text-color:$color-success-foreground border-color:$color-success-border">Success — All files have been uploaded.</div>
        <div className="alert bg-color:$color-warning-background text-color:$color-warning-foreground border-color:$color-warning-border">Warning — Your session expires soon.</div>
        <div className="alert bg-color:$color-destructive-background text-color:$color-destructive-foreground border-color:$color-destructive-border">Error — Check the email address below.</div>
      </div>
      <label className="vstack gap:2" htmlFor="design-invalid-input">
        Email address
        <input aria-describedby="design-invalid-message" aria-invalid="true" className="input bg-color:$color-background text-color:$color-foreground border-color:$color-invalid focus-ring outline-color:$color-ring@focus-visible" defaultValue="name@" id="design-invalid-input" />
        <span className="text-caption text-color:$color-invalid" id="design-invalid-message">
          Enter a complete email address, such as name@example.com.
        </span>
      </label>
      <div className="hstack flex-wrap:wrap gap:3">
        <button className="btn h:$size-control-sm h:$size-control-sm@sm p-x:$space-control-inline rd:$radius-md bg-color:$color-secondary text-color:$color-secondary-foreground border-color:$color-border-strong focus-ring" type="button">
          Small control
        </button>
        <button
          className="btn h:$size-control h:$size-control@sm p-x:$space-control-inline rd:$radius-md bg-color:$color-secondary text-color:$color-secondary-foreground border-color:$color-border-strong focus-ring bg-color:$color-hover@hover transition-property:colors transition-duration:$duration-fast transition-timing:$ease-standard transition:none@motion-reduce"
          type="button"
        >
          Hover or focus
        </button>
        <button className="btn h:$size-control-lg h:$size-control-lg@sm p-x:$space-control-inline rd:$radius-md bg-color:$color-secondary text-color:$color-secondary-foreground border-color:$color-border-strong opacity:$opacity-disabled@disabled" disabled type="button">
          Unavailable
        </button>
      </div>
      <p className="m:0 text-caption text-color:$color-muted-foreground">
        The size samples show the comfortable density. The definition below includes compact viewport overrides. Alias values affect components only where the corresponding utility is applied; existing preset geometry does not automatically consume them.
      </p>
    </div>
  );
}
