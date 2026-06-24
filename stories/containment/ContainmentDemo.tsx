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

// contain-intrinsic-size and its axis longhands: placeholder size for an element whose
// own content is skipped (e.g. `content-vis:auto` while off-screen), so the page reserves
// space and the scrollbar stays stable. No visible change once content renders.
export function ContainIntrinsicSizeDemo() {
  return (
    <DemoCanvas title="contain-intrinsic-size" intro="Reserves a placeholder size for an element whose rendering is skipped (e.g. with content-visibility:auto), keeping layout and scrollbars stable.">
      <DemoSection label="contain-intrinsic-size:[auto_300px]" note="Reserves 300px in both axes while content is skipped; `auto` lets the last-rendered size win once known.">
        <div className="content-vis:auto contain-intrinsic-size:[auto_300px]" style={frame}>
          off-screen-sized region
        </div>
      </DemoSection>
      <DemoSection label="contain-intrinsic-size:300" note="Bare number → px. Reserves a 300px square placeholder.">
        <div className="content-vis:auto contain-intrinsic-size:300" style={frame}>
          300px placeholder
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ContainIntrinsicWidthDemo() {
  return (
    <DemoCanvas title="contain-intrinsic-width" intro="The inline (width) axis of contain-intrinsic-size — placeholder width for skipped content.">
      <DemoSection label="contain-intrinsic-width:300px" note="Reserves a 300px width while the element's content is skipped.">
        <div className="content-vis:auto contain-intrinsic-width:300px" style={frame}>
          width-reserved region
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ContainIntrinsicHeightDemo() {
  return (
    <DemoCanvas title="contain-intrinsic-height" intro="The block (height) axis of contain-intrinsic-size — placeholder height for skipped content.">
      <DemoSection label="contain-intrinsic-height:200px" note="Reserves a 200px height while the element's content is skipped.">
        <div className="content-vis:auto contain-intrinsic-height:200px" style={frame}>
          height-reserved region
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ContainIntrinsicBlockSizeDemo() {
  return (
    <DemoCanvas title="contain-intrinsic-block-size" intro="Logical block-axis placeholder size (height in horizontal writing modes) for skipped content.">
      <DemoSection label="contain-intrinsic-block-size:100px" note="Reserves 100px in the block axis while content is skipped.">
        <div className="content-vis:auto contain-intrinsic-block-size:100px" style={frame}>
          block-size-reserved region
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}

export function ContainIntrinsicInlineSizeDemo() {
  return (
    <DemoCanvas title="contain-intrinsic-inline-size" intro="Logical inline-axis placeholder size (width in horizontal writing modes) for skipped content.">
      <DemoSection label="contain-intrinsic-inline-size:50px" note="Reserves 50px in the inline axis while content is skipped.">
        <div className="content-vis:auto contain-intrinsic-inline-size:50px" style={frame}>
          inline-size-reserved region
        </div>
      </DemoSection>
    </DemoCanvas>
  );
}
