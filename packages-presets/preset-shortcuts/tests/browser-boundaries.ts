// Run with Bun and open the printed URL. These nested and self-direction
// cases exercise actual CSS ownership, not string-only selector assertions.
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetShortcuts } from "../src";

const markup = `
<h1>Owned shortcut boundaries</h1>
<section><select id="select-self" dir="rtl" class="select"><option>RTL</option></select>
<div dir="rtl"><select id="select-nested" dir="ltr" class="select"><option>LTR inside RTL</option></select></div>
<a id="badge-self" dir="rtl" class="badge badge--link" href="#results">RTL</a>
<div dir="rtl"><a id="badge-nested" dir="ltr" class="badge badge--link" href="#results">LTR</a></div></section>
<ol class="breadcrumb-list"><li id="crumb-self" dir="rtl" class="breadcrumb-item">RTL</li><li>End</li></ol>
<ol class="breadcrumb-list" dir="rtl"><li id="crumb-nested" dir="ltr" class="breadcrumb-item">LTR</li><li>End</li></ol>
<section><div class="tooltip">Anchor<span id="tooltip-self" dir="rtl" class="tooltip-content tooltip-content--top">RTL</span></div>
<div class="tooltip" dir="rtl">Anchor<span id="tooltip-nested" dir="ltr" class="tooltip-content tooltip-content--top">LTR</span></div></section>
<ol class="steps steps--vertical" dir="rtl"><li class="step"><div class="step-row"><span class="step-marker">1</span></div></li><li class="step"><div class="step-row"><span id="connector-self" class="step-connector"></span><span class="step-marker">2</span></div></li></ol>
<div dir="rtl"><ol dir="ltr" class="steps steps--vertical"><li class="step"><div class="step-row"><span class="step-marker">1</span></div></li><li class="step"><div class="step-row"><span id="connector-nested" class="step-connector"></span><span class="step-marker">2</span></div></li></ol></div>
<ol class="steps steps--vertical"><li class="step"><div class="step-row"><span class="step-marker">1</span><div class="step-content">
  <ol class="steps"><li class="step"><div id="row-inner" class="step-row"><span class="step-marker">A</span></div></li><li class="step"><div class="step-row"><span id="connector-inner" class="step-connector"></span><span class="step-marker">B</span></div></li></ol>
</div></div></li></ol>
<ol class="timeline timeline--vertical"><li class="timeline-item"><span class="timeline-start">Outer start</span><div class="timeline-end">
  <ol class="timeline"><li class="timeline-item"><span id="timeline-inner-start" class="timeline-start">Inner start</span><span class="timeline-middle">O</span><span id="timeline-inner-end" class="timeline-end">Inner end</span><hr id="timeline-inner-rule"></li></ol>
</div></li></ol>
<div class="chat chat--end"><div class="chat-bubble">Outer<div class="chat chat--start"><div id="chat-inner" class="chat-bubble">Inner</div></div></div></div>
<div class="chat chat--start"><div id="chat-reference" class="chat-bubble">Standalone start</div></div>
<span class="swap swap--active"><span class="swap-on">Outer on<span class="swap"><span id="swap-inner-on" class="swap-on">Inner on</span><span id="swap-inner-off" class="swap-off">Inner off</span></span></span><span class="swap-off">Outer off</span></span>
<div class="card card--side" style="width:400px"><div class="card-body"><div class="card" style="width:100px"><figure class="card-media" style="height:80px"><img id="card-inner-image" width="100" height="50" alt="Fixture" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='50'%3E%3C/svg%3E"></figure></div></div></div>
<pre id="results"></pre>`;

function checkBrowser() {
  const s = (id: string, pseudo?: string) => getComputedStyle(document.getElementById(id)!, pseudo);
  const checks = {
    selectSelf: s("select-self").backgroundPosition === "18px 50%, 14px 50%",
    selectNested: s("select-nested").backgroundPosition === "calc(100% - 18px) 50%, calc(100% - 14px) 50%",
    badgeSelf: s("badge-self", "::before").translate === "50% -50%",
    badgeNested: s("badge-nested", "::before").translate === "-50% -50%",
    crumbSelf: s("crumb-self", "::after").rotate === "-45deg",
    crumbNested: s("crumb-nested", "::after").rotate === "45deg",
    tooltipSelf: s("tooltip-self").translate === "50%",
    tooltipNested: s("tooltip-nested").translate === "-50%",
    stepsSelf: s("connector-self").translate === "50% -50%",
    stepsNested: s("connector-nested").translate === "-50% -50%",
    nestedStepsColumns: s("row-inner").gridTemplateColumns === "180px",
    nestedConnector: s("connector-inner").display !== "none" && s("connector-inner").borderTopWidth === "2px" && Number.parseFloat(s("connector-inner").width) > 0,
    timelineInnerStart: s("timeline-inner-start").gridArea === "1 / 1 / 2 / 4",
    timelineInnerEnd: s("timeline-inner-end").gridArea === "3 / 1 / 4 / 4",
    timelineInnerRule: s("timeline-inner-rule").height === "1px",
    chatInner: s("chat-inner").borderEndEndRadius === s("chat-reference").borderEndEndRadius,
    swapInnerOn: s("swap-inner-on").opacity === "0",
    swapInnerOff: s("swap-inner-off").opacity === "1",
    cardInnerHeight: Number.parseFloat(s("card-inner-image").height) === Number.parseFloat(s("card-inner-image").width) / 2,
  };
  document.getElementById("results")!.textContent = JSON.stringify({ passed: Object.values(checks).every(Boolean), checks }, null, 2);
}

const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetShortcuts()] });
const { css } = await generator.generate(markup);
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch() {
    return new Response(
      `<!doctype html><html lang="en"><style>${css}body{padding:40px}section{display:flex;gap:32px;margin:64px 0}select{width:180px!important}.step-row{width:180px}.timeline,.steps,.chat{margin:32px 0}</style>${markup}<script>window.addEventListener("load", ${checkBrowser.toString()});</script></html>`,
      { headers: { "content-type": "text/html" } },
    );
  },
});
console.log(server.url.href);
