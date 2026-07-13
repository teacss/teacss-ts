import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("shape-outside", () => {
  assertRule("shape-outside:none", ".shape-outside\\:none{shape-outside:none;}");
  assertRule("shape-outside:margin-box", ".shape-outside\\:margin-box{shape-outside:margin-box;}");
  assertRule("shape-outside:border-box", ".shape-outside\\:border-box{shape-outside:border-box;}");
  assertRule("shape-outside:padding-box", ".shape-outside\\:padding-box{shape-outside:padding-box;}");
  assertRule("shape-outside:content-box", ".shape-outside\\:content-box{shape-outside:content-box;}");
  assertRule("shape-outside:[circle(50%)]", ".shape-outside\\:\\[circle\\(50\\%\\)\\]{shape-outside:circle(50%);}");
  assertRule("shape-outside:[url(mask.png)]", ".shape-outside\\:\\[url\\(mask\\.png\\)\\]{shape-outside:url(mask.png);}");
  assertRule("shape-outside:$s", ".shape-outside\\:\\$s{shape-outside:var(--s);}");
  assertRule("shape-outside:inherit", ".shape-outside\\:inherit{shape-outside:inherit;}");
  assertRule("shape-outside:initial", ".shape-outside\\:initial{shape-outside:initial;}");
  assertRule("shape-outside:revert", ".shape-outside\\:revert{shape-outside:revert;}");
  assertRule("shape-outside:revert-layer", ".shape-outside\\:revert-layer{shape-outside:revert-layer;}");
  assertRule("shape-outside:unset", ".shape-outside\\:unset{shape-outside:unset;}");
});

describe("shape-inside", () => {
  assertRule("shape-inside:auto", ".shape-inside\\:auto{shape-inside:auto;}");
  assertRule("shape-inside:outside-shape", ".shape-inside\\:outside-shape{shape-inside:outside-shape;}");
  assertRule("shape-inside:display", ".shape-inside\\:display{shape-inside:display;}");
  assertRule("shape-inside:margin-box", ".shape-inside\\:margin-box{shape-inside:margin-box;}");
  assertRule("shape-inside:border-box", ".shape-inside\\:border-box{shape-inside:border-box;}");
  assertRule("shape-inside:padding-box", ".shape-inside\\:padding-box{shape-inside:padding-box;}");
  assertRule("shape-inside:content-box", ".shape-inside\\:content-box{shape-inside:content-box;}");
  assertRule("shape-inside:[circle(50%)]", ".shape-inside\\:\\[circle\\(50\\%\\)\\]{shape-inside:circle(50%);}");
  assertRule("shape-inside:[circle(50%)_border-box]", ".shape-inside\\:\\[circle\\(50\\%\\)_border-box\\]{shape-inside:circle(50%) border-box;}");
  assertRule("shape-inside:[url(mask.png)]", ".shape-inside\\:\\[url\\(mask\\.png\\)\\]{shape-inside:url(mask.png);}");
  assertRule("shape-inside:$s", ".shape-inside\\:\\$s{shape-inside:var(--s);}");
  assertRule("shape-inside:inherit", ".shape-inside\\:inherit{shape-inside:inherit;}");
  assertRule("shape-inside:none", "");
  assertRule("shape-inside:foo", "");

  assertMerge(["shape-inside:auto", "shape-inside:display"], "shape-inside:display");
});

describe("shape-margin", () => {
  assertRule("shape-margin:8", ".shape-margin\\:8{shape-margin:2rem;}");
  assertRule("shape-margin:1rem", ".shape-margin\\:1rem{shape-margin:1rem;}");
  assertRule("shape-margin:10%", ".shape-margin\\:10\\%{shape-margin:10%;}");
  assertRule("shape-margin:[2px]", ".shape-margin\\:\\[2px\\]{shape-margin:2px;}");
  assertRule("shape-margin:$m", ".shape-margin\\:\\$m{shape-margin:var(--m);}");
  assertRule("shape-margin:inherit", ".shape-margin\\:inherit{shape-margin:inherit;}");
  assertRule("shape-margin:initial", ".shape-margin\\:initial{shape-margin:initial;}");
  assertRule("shape-margin:revert", ".shape-margin\\:revert{shape-margin:revert;}");
  assertRule("shape-margin:revert-layer", ".shape-margin\\:revert-layer{shape-margin:revert-layer;}");
  assertRule("shape-margin:unset", ".shape-margin\\:unset{shape-margin:unset;}");
  assertRule("shape-margin:-1", "");
  assertRule("shape-margin:[-2px]", "");
  assertRule("shape-margin:[2px_3px]", "");
  assertRule("shape-margin:auto", "");
  assertMerge(["shape-margin:8", "shape-margin:-1"], "shape-margin:8 shape-margin:-1");
});

describe("shape-image-threshold", () => {
  assertRule("shape-image-threshold:0", ".shape-image-threshold\\:0{shape-image-threshold:0;}");
  assertRule("shape-image-threshold:0.5", ".shape-image-threshold\\:0\\.5{shape-image-threshold:0.5;}");
  assertRule("shape-image-threshold:1", ".shape-image-threshold\\:1{shape-image-threshold:1;}");
  assertRule("shape-image-threshold:50%", ".shape-image-threshold\\:50\\%{shape-image-threshold:50%;}");
  assertRule("shape-image-threshold:[0.5]", ".shape-image-threshold\\:\\[0\\.5\\]{shape-image-threshold:0.5;}");
  assertRule("shape-image-threshold:$t", ".shape-image-threshold\\:\\$t{shape-image-threshold:var(--t);}");
  assertRule("shape-image-threshold:inherit", ".shape-image-threshold\\:inherit{shape-image-threshold:inherit;}");
  assertRule("shape-image-threshold:initial", ".shape-image-threshold\\:initial{shape-image-threshold:initial;}");
  assertRule("shape-image-threshold:revert", ".shape-image-threshold\\:revert{shape-image-threshold:revert;}");
  assertRule("shape-image-threshold:revert-layer", ".shape-image-threshold\\:revert-layer{shape-image-threshold:revert-layer;}");
  assertRule("shape-image-threshold:unset", ".shape-image-threshold\\:unset{shape-image-threshold:unset;}");
  assertRule("shape-image-threshold:foo", "");
  assertRule("shape-image-threshold:[red]", "");
  assertRule("shape-image-threshold:[0.5_0.8]", "");
  assertMerge(["shape-image-threshold:0.5", "shape-image-threshold:foo"], "shape-image-threshold:0.5 shape-image-threshold:foo");
});

describe("border-boundary", () => {
  assertRule("border-boundary:none", ".border-boundary\\:none{border-boundary:none;}");
  assertRule("border-boundary:parent", ".border-boundary\\:parent{border-boundary:parent;}");
  assertRule("border-boundary:display", ".border-boundary\\:display{border-boundary:display;}");
  assertRule("border-boundary:$mode", ".border-boundary\\:\\$mode{border-boundary:var(--mode);}");
  assertRule("border-boundary:inherit", ".border-boundary\\:inherit{border-boundary:inherit;}");
  assertRule("border-boundary:[display]", ".border-boundary\\:\\[display\\]{border-boundary:display;}");
  assertRule("border-boundary:auto", "");

  assertMerge(["border-boundary:none", "border-boundary:display"], "border-boundary:display");
});

describe("CSS Exclusions wrap controls", () => {
  assertRule("wrap-flow:auto", ".wrap-flow\\:auto{wrap-flow:auto;}");
  assertRule("wrap-flow:both", ".wrap-flow\\:both{wrap-flow:both;}");
  assertRule("wrap-flow:start", ".wrap-flow\\:start{wrap-flow:start;}");
  assertRule("wrap-flow:end", ".wrap-flow\\:end{wrap-flow:end;}");
  assertRule("wrap-flow:minimum", ".wrap-flow\\:minimum{wrap-flow:minimum;}");
  assertRule("wrap-flow:maximum", ".wrap-flow\\:maximum{wrap-flow:maximum;}");
  assertRule("wrap-flow:clear", ".wrap-flow\\:clear{wrap-flow:clear;}");
  assertRule("wrap-flow:$flow", ".wrap-flow\\:\\$flow{wrap-flow:var(--flow);}");
  assertRule("wrap-flow:inherit", ".wrap-flow\\:inherit{wrap-flow:inherit;}");
  assertRule("wrap-flow:[both]", ".wrap-flow\\:\\[both\\]{wrap-flow:both;}");
  assertRule("wrap-flow:none", "");

  assertRule("wrap-through:wrap", ".wrap-through\\:wrap{wrap-through:wrap;}");
  assertRule("wrap-through:none", ".wrap-through\\:none{wrap-through:none;}");
  assertRule("wrap-through:$mode", ".wrap-through\\:\\$mode{wrap-through:var(--mode);}");
  assertRule("wrap-through:inherit", ".wrap-through\\:inherit{wrap-through:inherit;}");
  assertRule("wrap-through:[none]", ".wrap-through\\:\\[none\\]{wrap-through:none;}");
  assertRule("wrap-through:auto", "");

  assertMerge(["wrap-flow:both", "wrap-flow:clear"], "wrap-flow:clear");
  assertMerge(["wrap-through:wrap", "wrap-through:none"], "wrap-through:none");
});
