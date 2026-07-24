import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { assertMatched, assertMerge, assertPrimitives, assertRule, assertUtilities } from "../../tests/testers";
import { presetStandard } from "../index";

describe("line-height (full name only)", () => {
  assertRule("line-height:1", ".line-height\\:1{line-height:1;}");
  assertRule("line-height:none", "");
  assertRule("line-height:normal", ".line-height\\:normal{line-height:normal;}");
  assertRule("line-height:1x", ".line-height\\:1x{line-height:var(--line-height-1x);}");
  assertRule("line-height:1.5", ".line-height\\:1\\.5{line-height:1.5;}");
  assertRule("line-height:24px", ".line-height\\:24px{line-height:24px;}");
  assertRule("line-height:50%", ".line-height\\:50\\%{line-height:50%;}");
  assertRule("line-height:[1.4]", ".line-height\\:\\[1\\.4\\]{line-height:1.4;}");
  assertRule("line-height:$x", ".line-height\\:\\$x{line-height:var(--x);}");
  assertRule("line-height:inherit", ".line-height\\:inherit{line-height:inherit;}");
  assertRule("line-height:-1", "");
  assertRule("line-height:[-1px]", "");
  assertRule("line-height:[1_2]", "");
  assertRule("line-h:none", "");

  it("keeps direct and retired values independent of custom theme keys", async () => {
    const generator = await createGenerator({ presets: [presetStandard()], theme: { lineHeight: { "1": "7", none: "2" } } });
    const direct = await generator.generate("line-height:1", { minify: true, preflights: false });
    const retired = await generator.generate("line-height:none", { minify: true, preflights: false });

    expect(direct.getLayer("utilities")).toEqual(".line-height\\:1{line-height:1;}");
    expect(retired.getLayer("utilities")).toEqual("");
  });
});

describe("CSS Line Grid properties", () => {
  assertRule("line-grid:match-parent", ".line-grid\\:match-parent{line-grid:match-parent;}");
  assertRule("line-grid:create", ".line-grid\\:create{line-grid:create;}");
  assertRule("line-grid:$grid", ".line-grid\\:\\$grid{line-grid:var(--grid);}");
  assertRule("line-grid:[create]", ".line-grid\\:\\[create\\]{line-grid:create;}");
  assertRule("line-grid:inherit", ".line-grid\\:inherit{line-grid:inherit;}");
  assertRule("line-grid:none", "");

  assertRule("line-snap:none", ".line-snap\\:none{line-snap:none;}");
  assertRule("line-snap:baseline", ".line-snap\\:baseline{line-snap:baseline;}");
  assertRule("line-snap:contain", ".line-snap\\:contain{line-snap:contain;}");
  assertRule("line-snap:$snap", ".line-snap\\:\\$snap{line-snap:var(--snap);}");
  assertRule("line-snap:[baseline]", ".line-snap\\:\\[baseline\\]{line-snap:baseline;}");
  assertRule("line-snap:inherit", ".line-snap\\:inherit{line-snap:inherit;}");
  assertRule("line-snap:block-start", "");

  assertRule("box-snap:none", ".box-snap\\:none{box-snap:none;}");
  assertRule("box-snap:block-start", ".box-snap\\:block-start{box-snap:block-start;}");
  assertRule("box-snap:block-end", ".box-snap\\:block-end{box-snap:block-end;}");
  assertRule("box-snap:center", ".box-snap\\:center{box-snap:center;}");
  assertRule("box-snap:baseline", ".box-snap\\:baseline{box-snap:baseline;}");
  assertRule("box-snap:last-baseline", ".box-snap\\:last-baseline{box-snap:last-baseline;}");
  assertRule("box-snap:$snap", ".box-snap\\:\\$snap{box-snap:var(--snap);}");
  assertRule("box-snap:$snap|baseline", ".box-snap\\:\\$snap\\|baseline{box-snap:var(--snap, baseline);}");
  assertRule("box-snap:$snap|var(--fallback)", ".box-snap\\:\\$snap\\|var\\(--fallback\\){box-snap:var(--snap, var(--fallback));}");
  assertRule("box-snap:$snap|var(--fallback,first-baseline)", "");
  assertRule("box-snap:$snap|first-baseline", "");
  assertRule("box-snap:$snap|[first-baseline]", "");
  assertRule("box-snap:$snap|garbage", "");
  assertRule("box-snap:[baseline]", ".box-snap\\:\\[baseline\\]{box-snap:baseline;}");
  assertRule("box-snap:[inherit]", ".box-snap\\:\\[inherit\\]{box-snap:inherit;}");
  assertRule("box-snap:[var(--snap)]", ".box-snap\\:\\[var\\(--snap\\)\\]{box-snap:var(--snap);}");
  assertRule("box-snap:[var(--snap,_baseline)]", ".box-snap\\:\\[var\\(--snap\\,_baseline\\)\\]{box-snap:var(--snap, baseline);}");
  assertRule("box-snap:[var(--snap,_first-baseline)]", "");
  assertRule("box-snap:[\\76_ar(--snap,_first-baseline)]", "");
  assertRule("box-snap:[first-baseline]", "");
  assertRule("box-snap:inherit", ".box-snap\\:inherit{box-snap:inherit;}");
  assertRule("box-snap:first-baseline", "");

  assertMerge(["line-grid:match-parent", "line-grid:create"], "line-grid:create");
  assertMerge(["line-snap:none", "line-snap:baseline"], "line-snap:baseline");
  assertMerge(["box-snap:none", "box-snap:center"], "box-snap:center");
});

describe("CSS Rhythm properties", () => {
  assertPrimitives("block-step", "");
  assertUtilities("block-step", "");

  assertRule("block-step-size:none", ".block-step-size\\:none{block-step-size:none;}");
  assertRule("block-step-size:6", ".block-step-size\\:6{block-step-size:1.5rem;}");
  assertRule("block-step-size:24px", ".block-step-size\\:24px{block-step-size:24px;}");
  assertRule("block-step-size:[calc(1lh+4px)]", ".block-step-size\\:\\[calc\\(1lh\\+4px\\)\\]{block-step-size:calc(1lh + 4px);}");
  assertRule("block-step-size:$step", ".block-step-size\\:\\$step{block-step-size:var(--step);}");
  assertRule("block-step-size:inherit", ".block-step-size\\:inherit{block-step-size:inherit;}");
  assertRule("block-step-size:-4", "");
  assertRule("block-step-size:[-4px]", "");
  assertRule("block-step-size:50%", "");

  assertRule("block-step-insert:margin-box", ".block-step-insert\\:margin-box{block-step-insert:margin-box;}");
  assertRule("block-step-insert:padding-box", ".block-step-insert\\:padding-box{block-step-insert:padding-box;}");
  assertRule("block-step-insert:content-box", ".block-step-insert\\:content-box{block-step-insert:content-box;}");
  assertRule("block-step-insert:$insert", ".block-step-insert\\:\\$insert{block-step-insert:var(--insert);}");
  assertRule("block-step-insert:inherit", ".block-step-insert\\:inherit{block-step-insert:inherit;}");
  assertRule("block-step-insert:auto", "");

  assertRule("block-step-align:auto", ".block-step-align\\:auto{block-step-align:auto;}");
  assertRule("block-step-align:center", ".block-step-align\\:center{block-step-align:center;}");
  assertRule("block-step-align:start", ".block-step-align\\:start{block-step-align:start;}");
  assertRule("block-step-align:end", ".block-step-align\\:end{block-step-align:end;}");
  assertRule("block-step-align:$align", ".block-step-align\\:\\$align{block-step-align:var(--align);}");
  assertRule("block-step-align:margin-box", "");

  assertRule("block-step-round:up", ".block-step-round\\:up{block-step-round:up;}");
  assertRule("block-step-round:down", ".block-step-round\\:down{block-step-round:down;}");
  assertRule("block-step-round:nearest", ".block-step-round\\:nearest{block-step-round:nearest;}");
  assertRule("block-step-round:$round", ".block-step-round\\:\\$round{block-step-round:var(--round);}");
  assertRule("block-step-round:center", "");

  assertRule("block-step:none", "");
  assertRule("block-step:6", "");
  assertRule("block-step:24px", "");
  assertRule("block-step:padding-box", "");
  assertRule("block-step:start", "");
  assertRule("block-step:nearest", "");
  assertRule("block-step:[24px_padding-box_start_nearest]", ".block-step\\:\\[24px_padding-box_start_nearest\\]{block-step:24px padding-box start nearest;}");
  assertRule("block-step:$value", ".block-step\\:\\$value{block-step:var(--value);}");
  assertRule("block-step:inherit", ".block-step\\:inherit{block-step:inherit;}");
  assertRule("block-step:-4", "");
  assertRule("block-step:50%", "");
  assertMatched("block-step:none", []);
  assertMatched("block-step:[24px_padding-box_start_nearest]", ["block-step:[24px_padding-box_start_nearest]"]);

  assertRule("line-height-step:0", ".line-height-step\\:0{line-height-step:0;}");
  assertRule("line-height-step:6", ".line-height-step\\:6{line-height-step:1.5rem;}");
  assertRule("line-height-step:24px", ".line-height-step\\:24px{line-height-step:24px;}");
  assertRule("line-height-step:[calc(1lh+4px)]", ".line-height-step\\:\\[calc\\(1lh\\+4px\\)\\]{line-height-step:calc(1lh + 4px);}");
  assertRule("line-height-step:$step", ".line-height-step\\:\\$step{line-height-step:var(--step);}");
  assertRule("line-height-step:inherit", ".line-height-step\\:inherit{line-height-step:inherit;}");
  assertRule("line-height-step:none", "");
  assertRule("line-height-step:-4", "");
  assertRule("line-height-step:[-4px]", "");
  assertRule("line-height-step:50%", "");

  assertMerge(["block-step-size:none", "block-step-size:6"], "block-step-size:6");
  assertMerge(["block-step-insert:margin-box", "block-step-insert:padding-box"], "block-step-insert:padding-box");
  assertMerge(["block-step-align:start", "block-step-align:end"], "block-step-align:end");
  assertMerge(["block-step-round:up", "block-step-round:nearest"], "block-step-round:nearest");
  assertMerge(["block-step", "block-step-size:24px", "block-step-insert:padding-box", "block-step-align:start", "block-step-round:nearest"], "block-step block-step-size:24px block-step-insert:padding-box block-step-align:start block-step-round:nearest");
  assertMerge(["block-step-size:24px", "block-step-insert:padding-box", "block-step-align:start", "block-step-round:nearest", "block-step"], "block-step-size:24px block-step-insert:padding-box block-step-align:start block-step-round:nearest block-step");
  assertMerge(["block-step:[24px_padding-box_start_nearest]", "block-step-size:24px"], "block-step:[24px_padding-box_start_nearest] block-step-size:24px");
  assertMerge(["block-step-size:24px", "block-step:[24px_padding-box_start_nearest]"], "block-step:[24px_padding-box_start_nearest]");
  assertMerge(["block-step:[24px_padding-box_start_nearest]!", "block-step-align:start"], "block-step:[24px_padding-box_start_nearest]!");
  assertMerge(["block-step-round:nearest@hover", "block-step:[24px_padding-box_start_nearest]@hover"], "block-step:[24px_padding-box_start_nearest]@hover");
  assertMerge(["line-height-step:0", "line-height-step:6"], "line-height-step:6");
});

describe("letter-spacing (full name only)", () => {
  assertRule("letter-spacing:normal", ".letter-spacing\\:normal{letter-spacing:normal;}");
  assertRule("letter-spacing:1x", ".letter-spacing\\:1x{letter-spacing:var(--letter-spacing-1x);}");
  assertRule("letter-spacing:9x", ".letter-spacing\\:9x{letter-spacing:var(--letter-spacing-9x);}");
  assertRule("letter-spacing:widest", "");
  assertRule("letter-spacing:0.1em", ".letter-spacing\\:0\\.1em{letter-spacing:0.1em;}");
  assertRule("letter-spacing:2px", ".letter-spacing\\:2px{letter-spacing:2px;}");
  assertRule("letter-spacing:-0.05em", ".letter-spacing\\:-0\\.05em{letter-spacing:-0.05em;}");
  assertRule("letter-spacing:1", ".letter-spacing\\:1{letter-spacing:calc(var(--spacing) * 1);}");
  assertRule("letter-spacing:[0.1em]", ".letter-spacing\\:\\[0\\.1em\\]{letter-spacing:0.1em;}");
  assertRule("letter-spacing:$x", ".letter-spacing\\:\\$x{letter-spacing:var(--x);}");
  assertRule("letter-spacing:inherit", ".letter-spacing\\:inherit{letter-spacing:inherit;}");
  assertRule("lsp:normal", "");
  assertRule("tracking:normal", "");
});

describe("word-spacing (full name only)", () => {
  assertRule("word-spacing:normal", ".word-spacing\\:normal{word-spacing:normal;}");
  assertRule("word-spacing:1x", ".word-spacing\\:1x{word-spacing:var(--word-spacing-1x);}");
  assertRule("wsp:normal", "");
  assertRule("word-spacing:9x", ".word-spacing\\:9x{word-spacing:var(--word-spacing-9x);}");
  assertRule("word-spacing:0.1em", ".word-spacing\\:0\\.1em{word-spacing:0.1em;}");
  assertRule("word-spacing:2px", ".word-spacing\\:2px{word-spacing:2px;}");
  assertRule("word-spacing:-0.05em", ".word-spacing\\:-0\\.05em{word-spacing:-0.05em;}");
  assertRule("word-spacing:50%", ".word-spacing\\:50\\%{word-spacing:50%;}");
  assertRule("word-spacing:1", ".word-spacing\\:1{word-spacing:calc(var(--spacing) * 1);}");
  assertRule("word-spacing:[0.1em]", ".word-spacing\\:\\[0\\.1em\\]{word-spacing:0.1em;}");
  assertRule("word-spacing:$x", ".word-spacing\\:\\$x{word-spacing:var(--x);}");
  assertRule("word-spacing:inherit", ".word-spacing\\:inherit{word-spacing:inherit;}");
});

describe("line-padding", () => {
  assertRule("line-padding:2", ".line-padding\\:2{line-padding:2px;}");
  assertRule("line-padding:0.5em", ".line-padding\\:0\\.5em{line-padding:0.5em;}");
  assertRule("line-padding:50%", "");
  assertRule("line-padding:[0.5em]", ".line-padding\\:\\[0\\.5em\\]{line-padding:0.5em;}");
  assertRule("line-padding:[50%]", ".line-padding\\:\\[50\\%\\]{line-padding:50%;}");
  assertRule("line-padding:$x", ".line-padding\\:\\$x{line-padding:var(--x);}");
  assertRule("line-padding:inherit", ".line-padding\\:inherit{line-padding:inherit;}");

  assertMerge(["line-padding:inherit", "line-padding:unset"], "line-padding:unset");
});

describe("word-break", () => {
  assertRule("word-break:normal", ".word-break\\:normal{word-break:normal;}");
  assertRule("word-break:break-all", ".word-break\\:break-all{word-break:break-all;}");
  assertRule("word-break:all", "");
  assertRule("word-break:keep-all", ".word-break\\:keep-all{word-break:keep-all;}");
  assertRule("word-break:keep", "");
  assertRule("word-break:break-word", ".word-break\\:break-word{word-break:break-word;}");
  assertRule("word-break:auto-phrase", ".word-break\\:auto-phrase{word-break:auto-phrase;}");
  assertRule("word-break:manual", ".word-break\\:manual{word-break:manual;}");
  assertRule("word-break:[break-all]", ".word-break\\:\\[break-all\\]{word-break:break-all;}");
  assertRule("word-break:$x", ".word-break\\:\\$x{word-break:var(--x);}");
  assertRule("word-break:inherit", ".word-break\\:inherit{word-break:inherit;}");
});

describe("white-space (full name only — no abbrev)", () => {
  assertRule("white-space:normal", ".white-space\\:normal{white-space:normal;}");
  assertRule("white-space:pre", ".white-space\\:pre{white-space:pre;}");
  assertRule("white-space:nowrap", ".white-space\\:nowrap{white-space:nowrap;}");
  assertRule("white-space:pre-wrap", ".white-space\\:pre-wrap{white-space:pre-wrap;}");
  assertRule("white-space:pre-line", ".white-space\\:pre-line{white-space:pre-line;}");
  assertRule("white-space:break-spaces", ".white-space\\:break-spaces{white-space:break-spaces;}");
  assertRule("white-space:[pre]", ".white-space\\:\\[pre\\]{white-space:pre;}");
  assertRule("white-space:$x", ".white-space\\:\\$x{white-space:var(--x);}");
  assertRule("white-space:inherit", ".white-space\\:inherit{white-space:inherit;}");

  assertMerge(["white-space:nowrap", "white-space-collapse:preserve"], "white-space:nowrap white-space-collapse:preserve");
  assertMerge(["white-space-collapse:preserve", "white-space:nowrap"], "white-space:nowrap");
  assertMerge(["white-space:nowrap", "text-wrap-mode:nowrap"], "white-space:nowrap text-wrap-mode:nowrap");
  assertMerge(["text-wrap-mode:nowrap", "white-space:nowrap"], "white-space:nowrap");
  assertMerge(["white-space:normal", "white-space:nowrap"], "white-space:nowrap");
  assertMerge(["white-space:nowrap!", "white-space-collapse:preserve"], "white-space:nowrap!");
  assertMerge(["white-space-collapse:preserve", "white-space:nowrap!"], "white-space:nowrap!");
  assertMerge(["white-space:nowrap@hover", "white-space-collapse:preserve"], "white-space:nowrap@hover white-space-collapse:preserve");
  assertMerge(["white-space-collapse:preserve@hover", "white-space:nowrap@hover"], "white-space:nowrap@hover");
});

describe("vertical-align (full name only)", () => {
  assertRule("vertical-align:baseline", ".vertical-align\\:baseline{vertical-align:baseline;}");
  assertRule("vertical-align:sub", ".vertical-align\\:sub{vertical-align:sub;}");
  assertRule("vertical-align:super", ".vertical-align\\:super{vertical-align:super;}");
  assertRule("vertical-align:text-top", ".vertical-align\\:text-top{vertical-align:text-top;}");
  assertRule("vertical-align:text-bottom", ".vertical-align\\:text-bottom{vertical-align:text-bottom;}");
  assertRule("vertical-align:middle", ".vertical-align\\:middle{vertical-align:middle;}");
  assertRule("vertical-align:top", ".vertical-align\\:top{vertical-align:top;}");
  assertRule("vertical-align:bottom", ".vertical-align\\:bottom{vertical-align:bottom;}");
  assertRule("align:middle", "");
  assertRule("vertical-align:10px", ".vertical-align\\:10px{vertical-align:10px;}");
  assertRule("vertical-align:-0.2em", ".vertical-align\\:-0\\.2em{vertical-align:-0.2em;}");
  assertRule("vertical-align:50%", ".vertical-align\\:50\\%{vertical-align:50%;}");
  assertRule("vertical-align:[middle]", ".vertical-align\\:\\[middle\\]{vertical-align:middle;}");
  assertRule("vertical-align:$x", ".vertical-align\\:\\$x{vertical-align:var(--x);}");
  assertRule("vertical-align:inherit", ".vertical-align\\:inherit{vertical-align:inherit;}");
});

describe("CSS Inline Layout Level 3 baseline controls", () => {
  assertRule("dominant-baseline:auto", ".dominant-baseline\\:auto{dominant-baseline:auto;}");
  assertRule("dominant-baseline:central", ".dominant-baseline\\:central{dominant-baseline:central;}");
  assertRule("dominant-baseline:$x", ".dominant-baseline\\:\\$x{dominant-baseline:var(--x);}");
  assertRule("dominant-baseline:inherit", ".dominant-baseline\\:inherit{dominant-baseline:inherit;}");

  assertRule("baseline-source:auto", ".baseline-source\\:auto{baseline-source:auto;}");
  assertRule("baseline-source:first", ".baseline-source\\:first{baseline-source:first;}");
  assertRule("baseline-source:last", ".baseline-source\\:last{baseline-source:last;}");
  assertRule("baseline-source:$x", ".baseline-source\\:\\$x{baseline-source:var(--x);}");

  assertRule("alignment-baseline:baseline", ".alignment-baseline\\:baseline{alignment-baseline:baseline;}");
  assertRule("alignment-baseline:alphabetic", ".alignment-baseline\\:alphabetic{alignment-baseline:alphabetic;}");
  assertRule("alignment-baseline:mathematical", ".alignment-baseline\\:mathematical{alignment-baseline:mathematical;}");
  assertRule("alignment-baseline:[text-before-edge]", ".alignment-baseline\\:\\[text-before-edge\\]{alignment-baseline:text-before-edge;}");
  assertRule("alignment-baseline:unset", ".alignment-baseline\\:unset{alignment-baseline:unset;}");

  assertRule("baseline-shift:sub", ".baseline-shift\\:sub{baseline-shift:sub;}");
  assertRule("baseline-shift:super", ".baseline-shift\\:super{baseline-shift:super;}");
  assertRule("baseline-shift:top", ".baseline-shift\\:top{baseline-shift:top;}");
  assertRule("baseline-shift:10px", ".baseline-shift\\:10px{baseline-shift:10px;}");
  assertRule("baseline-shift:-0.2em", ".baseline-shift\\:-0\\.2em{baseline-shift:-0.2em;}");
  assertRule("baseline-shift:50%", ".baseline-shift\\:50\\%{baseline-shift:50%;}");
  assertRule("baseline-shift:$x", ".baseline-shift\\:\\$x{baseline-shift:var(--x);}");

  assertMerge(["vertical-align:top", "baseline-shift:super"], "vertical-align:top baseline-shift:super");
  assertMerge(["baseline-shift:super", "vertical-align:top"], "vertical-align:top");
  assertMerge(["vertical-align:baseline", "alignment-baseline:text-top"], "vertical-align:baseline alignment-baseline:text-top");
  assertMerge(["alignment-baseline:text-top", "vertical-align:baseline"], "vertical-align:baseline");
});

describe("CSS Inline Layout Level 3 text-edge controls", () => {
  assertRule("line-fit-edge:leading", ".line-fit-edge\\:leading{line-fit-edge:leading;}");
  assertRule("line-fit-edge:text", ".line-fit-edge\\:text{line-fit-edge:text;}");
  assertRule("line-fit-edge:ideographic-ink", ".line-fit-edge\\:ideographic-ink{line-fit-edge:ideographic-ink;}");
  assertRule("line-fit-edge:[cap_alphabetic]", ".line-fit-edge\\:\\[cap_alphabetic\\]{line-fit-edge:cap alphabetic;}");
  assertRule("line-fit-edge:$x", ".line-fit-edge\\:\\$x{line-fit-edge:var(--x);}");
  assertRule("line-fit-edge:revert-layer", ".line-fit-edge\\:revert-layer{line-fit-edge:revert-layer;}");

  assertRule("text-box-trim:none", ".text-box-trim\\:none{text-box-trim:none;}");
  assertRule("text-box-trim:trim-start", ".text-box-trim\\:trim-start{text-box-trim:trim-start;}");
  assertRule("text-box-trim:trim-end", ".text-box-trim\\:trim-end{text-box-trim:trim-end;}");
  assertRule("text-box-trim:trim-both", ".text-box-trim\\:trim-both{text-box-trim:trim-both;}");
  assertRule("text-box-trim:inherit", ".text-box-trim\\:inherit{text-box-trim:inherit;}");

  assertRule("text-box-edge:auto", ".text-box-edge\\:auto{text-box-edge:auto;}");
  assertRule("text-box-edge:text", ".text-box-edge\\:text{text-box-edge:text;}");
  assertRule("text-box-edge:ideographic", ".text-box-edge\\:ideographic{text-box-edge:ideographic;}");
  assertRule("text-box-edge:[cap_alphabetic]", ".text-box-edge\\:\\[cap_alphabetic\\]{text-box-edge:cap alphabetic;}");
  assertRule("text-box-edge:$x", ".text-box-edge\\:\\$x{text-box-edge:var(--x);}");

  assertRule("inline-sizing:normal", ".inline-sizing\\:normal{inline-sizing:normal;}");
  assertRule("inline-sizing:stretch", ".inline-sizing\\:stretch{inline-sizing:stretch;}");
  assertRule("inline-sizing:$x", ".inline-sizing\\:\\$x{inline-sizing:var(--x);}");
  assertRule("inline-sizing:unset", ".inline-sizing\\:unset{inline-sizing:unset;}");
});

describe("CSS Inline Layout Level 3 initial-letter controls", () => {
  assertRule("initial-letter-align:alphabetic", ".initial-letter-align\\:alphabetic{initial-letter-align:alphabetic;}");
  assertRule("initial-letter-align:ideographic", ".initial-letter-align\\:ideographic{initial-letter-align:ideographic;}");
  assertRule("initial-letter-align:hanging", ".initial-letter-align\\:hanging{initial-letter-align:hanging;}");
  assertRule("initial-letter-align:leading", ".initial-letter-align\\:leading{initial-letter-align:leading;}");
  assertRule("initial-letter-align:border-box", ".initial-letter-align\\:border-box{initial-letter-align:border-box;}");
  assertRule("initial-letter-align:[border-box_ideographic]", ".initial-letter-align\\:\\[border-box_ideographic\\]{initial-letter-align:border-box ideographic;}");
  assertRule("initial-letter-align:$x", ".initial-letter-align\\:\\$x{initial-letter-align:var(--x);}");

  assertRule("initial-letter-wrap:none", ".initial-letter-wrap\\:none{initial-letter-wrap:none;}");
  assertRule("initial-letter-wrap:first", ".initial-letter-wrap\\:first{initial-letter-wrap:first;}");
  assertRule("initial-letter-wrap:all", ".initial-letter-wrap\\:all{initial-letter-wrap:all;}");
  assertRule("initial-letter-wrap:grid", ".initial-letter-wrap\\:grid{initial-letter-wrap:grid;}");
  assertRule("initial-letter-wrap:-40%", ".initial-letter-wrap\\:-40\\%{initial-letter-wrap:-40%;}");
  assertRule("initial-letter-wrap:[0.1em]", ".initial-letter-wrap\\:\\[0\\.1em\\]{initial-letter-wrap:0.1em;}");
  assertRule("initial-letter-wrap:$x", ".initial-letter-wrap\\:\\$x{initial-letter-wrap:var(--x);}");
  assertRule("initial-letter-wrap:[1px_2px]", "");
});

describe("writing-mode (full name only — no abbrev)", () => {
  assertRule("writing-mode:horizontal-tb", ".writing-mode\\:horizontal-tb{writing-mode:horizontal-tb;}");
  assertRule("writing-mode:vertical-rl", ".writing-mode\\:vertical-rl{writing-mode:vertical-rl;}");
  assertRule("writing-mode:vertical-lr", ".writing-mode\\:vertical-lr{writing-mode:vertical-lr;}");
  assertRule("writing-mode:sideways-rl", ".writing-mode\\:sideways-rl{writing-mode:sideways-rl;}");
  assertRule("writing-mode:sideways-lr", ".writing-mode\\:sideways-lr{writing-mode:sideways-lr;}");
  assertRule("writing-mode:normal", "");
  assertRule("writing-mode:[vertical-rl]", ".writing-mode\\:\\[vertical-rl\\]{writing-mode:vertical-rl;}");
  assertRule("writing-mode:$x", ".writing-mode\\:\\$x{writing-mode:var(--x);}");
  assertRule("writing-mode:inherit", ".writing-mode\\:inherit{writing-mode:inherit;}");
});

describe("hyphens (full name only — no abbrev)", () => {
  assertRule("hyphens:none", ".hyphens\\:none{hyphens:none;}");
  assertRule("hyphens:manual", ".hyphens\\:manual{hyphens:manual;}");
  assertRule("hyphens:auto", ".hyphens\\:auto{hyphens:auto;}");
  assertRule("hyphens:[manual]", ".hyphens\\:\\[manual\\]{hyphens:manual;}");
  assertRule("hyphens:$x", ".hyphens\\:\\$x{hyphens:var(--x);}");
  assertRule("hyphens:inherit", ".hyphens\\:inherit{hyphens:inherit;}");
});

describe("tab-size (full name only)", () => {
  assertRule("tab-size:4", ".tab-size\\:4{tab-size:4;}");
  assertRule("tab-size:0", ".tab-size\\:0{tab-size:0;}");
  assertRule("tab-size:4px", ".tab-size\\:4px{tab-size:4px;}");
  assertRule("tab-size:2em", ".tab-size\\:2em{tab-size:2em;}");
  assertRule("tab-size:-1", "");
  assertRule("tab-size:[-1px]", "");
  assertRule("tab:4", "");
  assertRule("tab-size:inherit", ".tab-size\\:inherit{tab-size:inherit;}");
});

describe("overflow-wrap (full name only — no abbrev)", () => {
  assertRule("overflow-wrap:normal", ".overflow-wrap\\:normal{overflow-wrap:normal;}");
  assertRule("overflow-wrap:break-word", ".overflow-wrap\\:break-word{overflow-wrap:break-word;}");
  assertRule("overflow-wrap:break", "");
  assertRule("overflow-wrap:anywhere", ".overflow-wrap\\:anywhere{overflow-wrap:anywhere;}");
  assertRule("overflow-wrap:[anywhere]", ".overflow-wrap\\:\\[anywhere\\]{overflow-wrap:anywhere;}");
  assertRule("overflow-wrap:$x", ".overflow-wrap\\:\\$x{overflow-wrap:var(--x);}");
  assertRule("overflow-wrap:inherit", ".overflow-wrap\\:inherit{overflow-wrap:inherit;}");
  assertRule("wrap:normal", "");
});

describe("direction", () => {
  assertRule("direction:ltr", ".direction\\:ltr{direction:ltr;}");
  assertRule("direction:rtl", ".direction\\:rtl{direction:rtl;}");
  assertRule("direction:inherit", ".direction\\:inherit{direction:inherit;}");
  assertRule("direction:foo", "");
});

describe("line-break", () => {
  assertRule("line-break:auto", ".line-break\\:auto{line-break:auto;}");
  assertRule("line-break:loose", ".line-break\\:loose{line-break:loose;}");
  assertRule("line-break:normal", ".line-break\\:normal{line-break:normal;}");
  assertRule("line-break:strict", ".line-break\\:strict{line-break:strict;}");
  assertRule("line-break:anywhere", ".line-break\\:anywhere{line-break:anywhere;}");
  assertRule("line-break:inherit", ".line-break\\:inherit{line-break:inherit;}");
  assertRule("line-break:initial", ".line-break\\:initial{line-break:initial;}");
  assertRule("line-break:revert", ".line-break\\:revert{line-break:revert;}");
  assertRule("line-break:revert-layer", ".line-break\\:revert-layer{line-break:revert-layer;}");
  assertRule("line-break:unset", ".line-break\\:unset{line-break:unset;}");
  assertRule("line-break:[strict]", ".line-break\\:\\[strict\\]{line-break:strict;}");
  assertRule("line-break:$x", ".line-break\\:\\$x{line-break:var(--x);}");
});

describe("white-space-collapse", () => {
  assertRule("white-space-collapse:collapse", ".white-space-collapse\\:collapse{white-space-collapse:collapse;}");
  assertRule("white-space-collapse:preserve", ".white-space-collapse\\:preserve{white-space-collapse:preserve;}");
  assertRule("white-space-collapse:preserve-breaks", ".white-space-collapse\\:preserve-breaks{white-space-collapse:preserve-breaks;}");
  assertRule("white-space-collapse:preserve-spaces", ".white-space-collapse\\:preserve-spaces{white-space-collapse:preserve-spaces;}");
  assertRule("white-space-collapse:break-spaces", ".white-space-collapse\\:break-spaces{white-space-collapse:break-spaces;}");
  assertRule("white-space-collapse:inherit", ".white-space-collapse\\:inherit{white-space-collapse:inherit;}");
  assertRule("white-space-collapse:initial", ".white-space-collapse\\:initial{white-space-collapse:initial;}");
  assertRule("white-space-collapse:revert", ".white-space-collapse\\:revert{white-space-collapse:revert;}");
  assertRule("white-space-collapse:revert-layer", ".white-space-collapse\\:revert-layer{white-space-collapse:revert-layer;}");
  assertRule("white-space-collapse:unset", ".white-space-collapse\\:unset{white-space-collapse:unset;}");
  assertRule("white-space-collapse:[preserve]", ".white-space-collapse\\:\\[preserve\\]{white-space-collapse:preserve;}");
  assertRule("white-space-collapse:$x", ".white-space-collapse\\:\\$x{white-space-collapse:var(--x);}");

  assertMerge(["white-space-collapse:collapse", "white-space-collapse:preserve"], "white-space-collapse:preserve");
  assertMerge(["white-space-collapse:collapse!", "white-space-collapse:preserve"], "white-space-collapse:collapse!");
  assertMerge(["white-space-collapse:collapse@hover", "white-space-collapse:preserve"], "white-space-collapse:collapse@hover white-space-collapse:preserve");
  assertMerge(["white-space-collapse:collapse@hover", "white-space-collapse:preserve@hover"], "white-space-collapse:preserve@hover");
});

describe("white-space trimming and text-wrapping controls", () => {
  assertRule("white-space-trim:none", ".white-space-trim\\:none{white-space-trim:none;}");
  assertRule("white-space-trim:discard-before", ".white-space-trim\\:discard-before{white-space-trim:discard-before;}");
  assertRule("white-space-trim:[discard-before_discard-after]", ".white-space-trim\\:\\[discard-before_discard-after\\]{white-space-trim:discard-before discard-after;}");
  assertRule("white-space-trim:$x", ".white-space-trim\\:\\$x{white-space-trim:var(--x);}");
  assertRule("white-space-collapse:discard", ".white-space-collapse\\:discard{white-space-collapse:discard;}");

  assertRule("word-space-transform:none", ".word-space-transform\\:none{word-space-transform:none;}");
  assertRule("word-space-transform:space", ".word-space-transform\\:space{word-space-transform:space;}");
  assertRule("word-space-transform:[ideographic-space_auto-phrase]", ".word-space-transform\\:\\[ideographic-space_auto-phrase\\]{word-space-transform:ideographic-space auto-phrase;}");

  assertRule("wrap-before:auto", ".wrap-before\\:auto{wrap-before:auto;}");
  assertRule("wrap-before:avoid-line", ".wrap-before\\:avoid-line{wrap-before:avoid-line;}");
  assertRule("wrap-after:flex", ".wrap-after\\:flex{wrap-after:flex;}");
  assertRule("wrap-inside:avoid", ".wrap-inside\\:avoid{wrap-inside:avoid;}");
  assertRule("wrap-before:[avoid-flex]", ".wrap-before\\:\\[avoid-flex\\]{wrap-before:avoid-flex;}");

  assertMerge(["white-space-trim:inherit", "white-space-trim:unset"], "white-space-trim:unset");
  assertMerge(["word-space-transform:inherit", "word-space-transform:unset"], "word-space-transform:unset");
  assertMerge(["wrap-before:inherit", "wrap-before:unset"], "wrap-before:unset");
  assertMerge(["wrap-after:inherit", "wrap-after:unset"], "wrap-after:unset");
  assertMerge(["wrap-inside:inherit", "wrap-inside:unset"], "wrap-inside:unset");
});

describe("hyphenate-character", () => {
  assertRule("hyphenate-character:auto", ".hyphenate-character\\:auto{hyphenate-character:auto;}");
  assertRule("hyphenate-character:$hy", ".hyphenate-character\\:\\$hy{hyphenate-character:var(--hy);}");
  assertRule("hyphenate-character:inherit", ".hyphenate-character\\:inherit{hyphenate-character:inherit;}");
  assertRule("hyphenate-character:initial", ".hyphenate-character\\:initial{hyphenate-character:initial;}");
  assertRule("hyphenate-character:revert", ".hyphenate-character\\:revert{hyphenate-character:revert;}");
  assertRule("hyphenate-character:revert-layer", ".hyphenate-character\\:revert-layer{hyphenate-character:revert-layer;}");
  assertRule("hyphenate-character:unset", ".hyphenate-character\\:unset{hyphenate-character:unset;}");
});

describe("hyphenation limit controls", () => {
  assertRule("hyphenate-limit-zone:2", ".hyphenate-limit-zone\\:2{hyphenate-limit-zone:2px;}");
  assertRule("hyphenate-limit-zone:25%", ".hyphenate-limit-zone\\:25\\%{hyphenate-limit-zone:25%;}");
  assertRule("hyphenate-limit-zone:[4em]", ".hyphenate-limit-zone\\:\\[4em\\]{hyphenate-limit-zone:4em;}");
  assertRule("hyphenate-limit-zone:$x", ".hyphenate-limit-zone\\:\\$x{hyphenate-limit-zone:var(--x);}");

  assertRule("hyphenate-limit-chars:auto", ".hyphenate-limit-chars\\:auto{hyphenate-limit-chars:auto;}");
  assertRule("hyphenate-limit-chars:6", ".hyphenate-limit-chars\\:6{hyphenate-limit-chars:6;}");
  assertRule("hyphenate-limit-chars:[auto_3_4]", ".hyphenate-limit-chars\\:\\[auto_3_4\\]{hyphenate-limit-chars:auto 3 4;}");
  assertRule("hyphenate-limit-chars:[auto_0_4]", ".hyphenate-limit-chars\\:\\[auto_0_4\\]{hyphenate-limit-chars:auto 0 4;}");
  assertRule("hyphenate-limit-chars:[auto_3_4_5]", "");
  assertRule("hyphenate-limit-lines:no-limit", ".hyphenate-limit-lines\\:no-limit{hyphenate-limit-lines:no-limit;}");
  assertRule("hyphenate-limit-lines:2", ".hyphenate-limit-lines\\:2{hyphenate-limit-lines:2;}");
  assertRule("hyphenate-limit-lines:[0]", ".hyphenate-limit-lines\\:\\[0\\]{hyphenate-limit-lines:0;}");
  assertRule("hyphenate-limit-lines:[2_3]", "");
  assertRule("hyphenate-limit-last:spread", ".hyphenate-limit-last\\:spread{hyphenate-limit-last:spread;}");

  assertRule("hyphenate-limit-chars:0", ".hyphenate-limit-chars\\:0{hyphenate-limit-chars:0;}");
  assertRule("hyphenate-limit-lines:0", ".hyphenate-limit-lines\\:0{hyphenate-limit-lines:0;}");

  assertMerge(["hyphenate-limit-zone:inherit", "hyphenate-limit-zone:unset"], "hyphenate-limit-zone:unset");
  assertMerge(["hyphenate-limit-chars:inherit", "hyphenate-limit-chars:unset"], "hyphenate-limit-chars:unset");
  assertMerge(["hyphenate-limit-chars:auto", "hyphenate-limit-chars:0"], "hyphenate-limit-chars:0");
  assertMerge(["hyphenate-limit-lines:inherit", "hyphenate-limit-lines:unset"], "hyphenate-limit-lines:unset");
  assertMerge(["hyphenate-limit-lines:no-limit", "hyphenate-limit-lines:0"], "hyphenate-limit-lines:0");
  assertMerge(["hyphenate-limit-last:inherit", "hyphenate-limit-last:unset"], "hyphenate-limit-last:unset");
});

describe("text-combine-upright", () => {
  assertRule("text-combine-upright:none", ".text-combine-upright\\:none{text-combine-upright:none;}");
  assertRule("text-combine-upright:all", ".text-combine-upright\\:all{text-combine-upright:all;}");
  assertRule("text-combine-upright:digits", ".text-combine-upright\\:digits{text-combine-upright:digits;}");
  assertRule("text-combine-upright:[digits]", ".text-combine-upright\\:\\[digits\\]{text-combine-upright:digits;}");
  assertRule("text-combine-upright:[digits_2]", ".text-combine-upright\\:\\[digits_2\\]{text-combine-upright:digits 2;}");
  assertRule("text-combine-upright:[digits_1]", "");
  assertRule("text-combine-upright:[digits_5]", "");
  assertRule("text-combine-upright:[digits_2_3]", "");
  assertRule("text-combine-upright:inherit", ".text-combine-upright\\:inherit{text-combine-upright:inherit;}");
  assertRule("text-combine-upright:initial", ".text-combine-upright\\:initial{text-combine-upright:initial;}");
  assertRule("text-combine-upright:revert", ".text-combine-upright\\:revert{text-combine-upright:revert;}");
  assertRule("text-combine-upright:revert-layer", ".text-combine-upright\\:revert-layer{text-combine-upright:revert-layer;}");
  assertRule("text-combine-upright:unset", ".text-combine-upright\\:unset{text-combine-upright:unset;}");
  assertMerge(["text-combine-upright:digits", "text-combine-upright:[digits_2]"], "text-combine-upright:[digits_2]");
  assertMerge(["text-combine-upright:[digits_2]", "text-combine-upright:$combine"], "text-combine-upright:$combine");
  assertRule("text-combine-upright:$x", ".text-combine-upright\\:\\$x{text-combine-upright:var(--x);}");
  assertMerge(["text-combine-upright:none", "text-combine-upright:digits"], "text-combine-upright:digits");
});

describe("ruby annotation and bidirectional text controls", () => {
  assertRule("unicode-bidi:normal", ".unicode-bidi\\:normal{unicode-bidi:normal;}");
  assertRule("unicode-bidi:isolate-override", ".unicode-bidi\\:isolate-override{unicode-bidi:isolate-override;}");
  assertRule("unicode-bidi:$x", ".unicode-bidi\\:\\$x{unicode-bidi:var(--x);}");

  assertRule("ruby-position:alternate", ".ruby-position\\:alternate{ruby-position:alternate;}");
  assertRule("ruby-position:inter-character", ".ruby-position\\:inter-character{ruby-position:inter-character;}");
  assertRule("ruby-position:[alternate_under]", ".ruby-position\\:\\[alternate_under\\]{ruby-position:alternate under;}");
  assertRule("ruby-merge:merge", ".ruby-merge\\:merge{ruby-merge:merge;}");
  assertRule("ruby-align:space-around", ".ruby-align\\:space-around{ruby-align:space-around;}");
  assertRule("ruby-overhang:spaces", ".ruby-overhang\\:spaces{ruby-overhang:spaces;}");
  assertRule("ruby-overhang:none", ".ruby-overhang\\:none{ruby-overhang:none;}");

  assertMerge(["unicode-bidi:inherit", "unicode-bidi:unset"], "unicode-bidi:unset");
  assertMerge(["ruby-position:inherit", "ruby-position:unset"], "ruby-position:unset");
  assertMerge(["ruby-merge:inherit", "ruby-merge:unset"], "ruby-merge:unset");
  assertMerge(["ruby-align:inherit", "ruby-align:unset"], "ruby-align:unset");
  assertMerge(["ruby-overhang:inherit", "ruby-overhang:unset"], "ruby-overhang:unset");
});

describe("initial-letter", () => {
  assertRule("initial-letter:normal", ".initial-letter\\:normal{initial-letter:normal;}");
  assertRule("initial-letter:1", ".initial-letter\\:1{initial-letter:1;}");
  assertRule("initial-letter:2", ".initial-letter\\:2{initial-letter:2;}");
  assertRule("initial-letter:3", ".initial-letter\\:3{initial-letter:3;}");
  assertRule("initial-letter:[2_1]", ".initial-letter\\:\\[2_1\\]{initial-letter:2 1;}");
  assertRule("initial-letter:$x", ".initial-letter\\:\\$x{initial-letter:var(--x);}");
  assertRule("initial-letter:inherit", ".initial-letter\\:inherit{initial-letter:inherit;}");
  assertRule("initial-letter:initial", ".initial-letter\\:initial{initial-letter:initial;}");
  assertRule("initial-letter:revert", ".initial-letter\\:revert{initial-letter:revert;}");
  assertRule("initial-letter:revert-layer", ".initial-letter\\:revert-layer{initial-letter:revert-layer;}");
  assertRule("initial-letter:unset", ".initial-letter\\:unset{initial-letter:unset;}");
  assertRule("initial-letter:0", "");
  assertRule("initial-letter:0.5", "");
  assertRule("initial-letter:[2_0]", "");
  assertRule("initial-letter:[2_1.5]", "");
  assertRule("initial-letter:foo", "");
});

describe("properties not provided without Chromium support", () => {
  assertRule("hanging-punctuation:first", "");
  assertRule("hanging-punctuation:[first_force-end]", "");
});
