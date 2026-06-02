import { describe } from "bun:test";
import { assertRule } from "../testers";

describe("background-position", () => {
  assertRule("bg-position:center", ".bg-position\\:center{background-position:center;}");
  assertRule("bg-position:top-left", ".bg-position\\:top-left{background-position:top left;}");
  assertRule("bg-position:[10px_20px]", ".bg-position\\:\\[10px_20px\\]{background-position:10px 20px;}");
});

describe("background-origin / clip", () => {
  assertRule("bg-origin:border", ".bg-origin\\:border{background-origin:border-box;}");
  assertRule("bg-origin:content", ".bg-origin\\:content{background-origin:content-box;}");
  assertRule("bg-clip:border", ".bg-clip\\:border{background-clip:border-box;}");
  assertRule("bg-clip:text", ".bg-clip\\:text{background-clip:text;}");
});

describe("background-repeat", () => {
  assertRule("bg-repeat:x", ".bg-repeat\\:x{background-repeat:repeat-x;}");
  assertRule("bg-repeat:y", ".bg-repeat\\:y{background-repeat:repeat-y;}");
  assertRule("bg-repeat:both", ".bg-repeat\\:both{background-repeat:repeat;}");
  assertRule("bg-repeat:none", ".bg-repeat\\:none{background-repeat:no-repeat;}");
  assertRule("bg-repeat:space", ".bg-repeat\\:space{background-repeat:space;}");
});

describe("background-image", () => {
  assertRule("bg-image:none", ".bg-image\\:none{background-image:none;}");
  assertRule("bg-image:[url(x.png)]", ".bg-image\\:\\[url\\(x\\.png\\)\\]{background-image:url(x.png);}");
});

describe("background-attachment / blend-mode", () => {
  assertRule("bg-attach:fixed", ".bg-attach\\:fixed{background-attachment:fixed;}");
  assertRule("bg-attach:local", ".bg-attach\\:local{background-attachment:local;}");
  assertRule("bg-blend:multiply", ".bg-blend\\:multiply{background-blend-mode:multiply;}");
  assertRule("bg-blend:screen", ".bg-blend\\:screen{background-blend-mode:screen;}");
});

describe("background-size", () => {
  assertRule("bg-size:cover", ".bg-size\\:cover{background-size:cover;}");
  assertRule("bg-size:contain", ".bg-size\\:contain{background-size:contain;}");
  assertRule("bg-size:auto", ".bg-size\\:auto{background-size:auto;}");
  assertRule("bg-size:full", ".bg-size\\:full{background-size:100%;}");
  assertRule("bg-size:[200px]", ".bg-size\\:\\[200px\\]{background-size:200px;}");
});

describe("W3C: global keywords", () => {
  assertRule("bg-clip:inherit", ".bg-clip\\:inherit{background-clip:inherit;}");
  assertRule("bg-size:inherit", ".bg-size\\:inherit{background-size:inherit;}");
  assertRule("bg-repeat:inherit", ".bg-repeat\\:inherit{background-repeat:inherit;}");
});
