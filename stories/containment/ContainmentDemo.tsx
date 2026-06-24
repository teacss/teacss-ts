import { DemoCanvas, DemoSection } from "../_shared/DemoCanvas";

const box = { background: "#7c3aed", color: "#fff", padding: "6px 10px", borderRadius: 4 } as const;
const frame = { outline: "1px solid color-mix(in oklab, currentColor 13%, transparent)", background: "color-mix(in oklab, currentColor 3%, transparent)", padding: 8 } as const;

// Per-property demos: each renders above its property's reference table.

export function ContainerTypeDemo() {
  return (
    <DemoCanvas title="container-type" intro="Makes the element a query container so descendants can react to its size.">
      <DemoSection label="container-type:inline-size" note="Establishes an inline-size container; children can use @container queries. No visible change on its own.">
        <div className="container-type:inline-size" style={frame}>
          <div style={box}>query container</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ContainerNameDemo() {
  return (
    <DemoCanvas title="container-name" intro="Names a query container so @container rules can target it specifically.">
      <DemoSection label="container-name:sidebar" note="Labels this container 'sidebar' for targeted container queries. No visible change on its own.">
        <div className="container-name:sidebar container-type:inline-size" style={frame}>
          <div style={box}>named container</div>
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ContentVisibilityDemo() {
  return (
    <DemoCanvas title="content-visibility" intro="Lets the browser skip rendering off-screen content until it is needed.">
      <DemoSection label="content-vis:auto" note="Defers rendering of off-screen content for performance; no visible change here.">
        <div className="content-vis:auto" style={frame}>
          deferred-render region
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ContainDemo() {
  return (
    <DemoCanvas title="contain" intro="Promises a subtree is independent so the engine can skip work elsewhere — layout, paint, content, and content-visibility. No visible change.">
      <DemoSection label="contain:layout" note="Promises the subtree's layout is independent of the rest of the page, so the browser can skip re-laying-out siblings. No visible change.">
        <div className="contain:layout" style={frame}>
          layout-contained subtree
        </div>
      </DemoSection>

      <DemoSection label="contain:paint" note="Clips painting to the element's box and skips painting it when fully off-screen. No visible change here.">
        <div className="contain:paint" style={frame}>
          paint-contained subtree
        </div>
      </DemoSection>

      <DemoSection label="contain:content" note="Shorthand for layout + paint + style containment — a self-contained rendering boundary. No visible change.">
        <div className="contain:content" style={frame}>
          content-contained subtree
        </div>
      </DemoSection>

      <DemoSection label="content-vis:auto" note="Skips rendering work for off-screen content until it scrolls near the viewport — a big win for long pages. No visible change.">
        <div className="content-vis:auto" style={frame}>
          visibility-optimized block
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
