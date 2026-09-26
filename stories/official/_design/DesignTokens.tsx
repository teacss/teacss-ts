import { type DesignTokenGroup } from "./tokens";

export function DesignTokens({ group }: { group: DesignTokenGroup }) {
  return (
    <dl className="d:grid grid-columns:[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap:3 m:0 w:100% text-color:$color-foreground">
      {group.tokens.map(({ name, value, use }) => {
        return (
          <div className="vstack gap:2 p:4 border-width:1 border-color:$color-border rd:$radius-4x min-w:0" key={name}>
            <span aria-hidden="true" className="d:block w:12 h:12 border-width:1 border-color:$color-border" style={{ backgroundColor: `var(--${name})` }} />
            <dt className="font-family:mono font-size:2x overflow-wrap:anywhere">--{name}</dt>
            <dd className="m:0 text-caption text-color:$color-neutral overflow-wrap:anywhere">{use}</dd>
            <dd className="m:0 font-family:mono font-size:1x overflow-wrap:anywhere">{value}</dd>
          </div>
        );
      })}
    </dl>
  );
}

export function DesignExamples() {
  return (
    <div className="vstack gap:6 w:100% min-w:0 text-color:$color-foreground">
      <div className="d:grid grid-columns:[repeat(auto-fit,minmax(min(100%,16rem),1fr))] gap:3">
        <div className="alert bg-color:$color-general-background text-color:$color-general-foreground border-color:$color-general-border">Information — Your changes are saved locally.</div>
        <div className="alert bg-color:$color-success-background text-color:$color-success-foreground border-color:$color-success-border">Success — All files have been uploaded.</div>
        <div className="alert bg-color:$color-warning-background text-color:$color-warning-foreground border-color:$color-warning-border">Warning — Your session expires soon.</div>
        <div className="alert bg-color:$color-failure-background text-color:$color-failure-foreground border-color:$color-failure-border">Error — Check the email address below.</div>
      </div>
      <label className="vstack gap:2" htmlFor="design-invalid-input">
        Email address
        <input aria-describedby="design-invalid-message" aria-invalid="true" className="input bg-color:$color-background text-color:$color-foreground border-color:$color-failure focus-ring outline-style:solid@focus-visible outline-color:$color-focused@focus-visible" defaultValue="name@" id="design-invalid-input" />
        <span className="text-caption text-color:$color-failure" id="design-invalid-message">
          Enter a complete email address, such as name@example.com.
        </span>
      </label>
      <div className="hstack flex-wrap:wrap gap:3">
        <button className="btn p-x:3 rd:$radius-4x bg-color:$color-neutral-background text-color:$color-neutral-foreground border-color:$color-neutral-border-strong focus-ring" type="button">
          Neutral action
        </button>
        <button
          className="btn p-x:3 rd:$radius-4x bg-color:$color-neutral-background text-color:$color-neutral-foreground border-color:$color-neutral-border-strong focus-ring bg-color:$color-neutral-background-hover@hover transition-property:colors transition-duration:150 transition-timing:ease-out transition:none@motion-reduce"
          type="button"
        >
          Hover or focus
        </button>
        <button className="btn p-x:3 rd:$radius-4x bg-color:$color-neutral-background text-color:$color-neutral-foreground border-color:$color-neutral-border-strong" disabled type="button">
          Unavailable
        </button>
      </div>
      <p className="m:0 text-caption text-color:$color-neutral">Official defines semantic colors only. Sizes and motion use existing component styles and Standard utilities; no additional metric variables are installed.</p>
    </div>
  );
}
