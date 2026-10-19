import { afterAll, beforeAll, expect, it } from "bun:test";
import { chromium } from "playwright";
import { verifyLearningScenes } from "./storybook-scene-checks.mjs";

let browser;
beforeAll(async () => {
  browser = await chromium.launch();
});
// Playwright allows 30 seconds for graceful shutdown before forced cleanup.
afterAll(async () => {
  await browser?.close();
}, 35_000);
const scenes = ["one", "two"].map((key, index) => ({
  key,
  defaults: { scene: key, value: index + 1 },
  expected: { code: `${key}\n  example`, css: `.p${index + 1}{padding:${index + 1}px}`, tokens: [`p:${index + 1}`], preview: `<div data-learning-target="" class="p:${index + 1}">${key} example</div><output data-learning-observation="">Waiting for the rendered sample.</output>` },
}));
const row = { id: "fixture", form: "interactive", section: "standard", scenes };
async function fixture(mode, check, single = false) {
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  try {
    await page.setContent('<section data-learning-workbench="fixture"><button role="tab">Usage code</button><div data-learning-code><pre></pre></div><div data-learning-preview></div></section>');
    await page.evaluate(
      ({ mode, scenes, single }) => {
        const workbench = document.querySelector("[data-learning-workbench]");
        const preview = document.querySelector("[data-learning-preview]");
        const code = document.querySelector("pre");
        function render(scene) {
          workbench.dataset.learningScene = scene.key;
          workbench.dataset.learningArgs = JSON.stringify((mode === "args" && scene.key === "two" ? scenes[0] : scene).defaults);
          preview.dataset.learningScene = scene.key;
          const codeScene = mode === "code" ? scenes[0] : scene;
          code.replaceChildren(
            ...codeScene.expected.code.split("\n").map((line) => {
              const row = document.createElement("span");
              const number = document.createElement("span");
              number.textContent = "1";
              const value = document.createElement("span");
              value.textContent = `${line}\n`;
              row.append(number, value);
              return row;
            }),
          );
          preview.innerHTML = `<style></style><span data-learning-token><code></code></span>${(mode === "preview" ? scenes[0] : scene).expected.preview}`;
          preview.querySelector("style").textContent = (mode === "css" ? scenes[0] : scene).expected.css;
          preview.querySelector("code").textContent = (mode === "tokens" ? scenes[0] : scene).expected.tokens[0];
          const target = preview.querySelector("[data-learning-target]");
          if (mode === "preview-class") target.className = "p:1";
          if (mode === "preview-text") target.textContent = "one example";
          if (mode === "split-text") target.replaceChildren(document.createTextNode(scene.key), document.createTextNode(" example"));
          preview.querySelector("[data-learning-observation]").textContent = "Computed browser value";
          if (mode === "empty") preview.replaceChildren(...[...preview.children].filter((child) => child.tagName === "STYLE" || child.hasAttribute("data-learning-token")));
        }
        render(scenes[0]);
        if (mode !== "missing" && !single) {
          const select = document.createElement("select");
          select.setAttribute("aria-label", "Scenario");
          for (const scene of scenes) select.add(new Option(scene.key, scene.key));
          select.onchange = () => {
            if (mode !== "noop") render(scenes.find((scene) => scene.key === select.value));
          };
          workbench.prepend(select);
          if (mode === "duplicate") workbench.prepend(select.cloneNode(true));
        }
      },
      { mode, scenes, single },
    );
    await page.locator("[data-learning-workbench]").waitFor({ state: "visible" });
    await check(page, { ...row, scenes: single ? scenes.slice(0, 1) : scenes });
  } finally {
    await page.close();
  }
}

it("records both observed scenes and accepts a single scene without a selector", async () => {
  await fixture("split-text", async (page, row) => expect(await verifyLearningScenes(page, row, { timeout: 250 })).toEqual(["one", "two"]));
  await fixture("working", async (page, row) => expect(await verifyLearningScenes(page, row, { timeout: 250 })).toEqual(["one"]), true);
}, 15000);

for (const mode of ["missing", "duplicate", "noop", "args", "code", "css", "tokens", "empty", "preview", "preview-class", "preview-text"]) {
  it(`rejects ${mode} scene evidence`, async () => {
    await fixture(mode, async (page, row) => {
      const error = await verifyLearningScenes(page, row, { timeout: 250 }).then(
        () => null,
        (error) => error,
      );
      expect(error).toBeInstanceOf(Error);
      expect(error.message).toContain(mode === "missing" || mode === "duplicate" ? "requires one Scenario selector" : "rendered scene");
    });
  }, 15000);
}

for (const mode of ["generated-ids", "controlled-select", "both", "broken-reference", "miswired-reference", "reordered-references", "duplicate-id", "wrong-selection", "stale-selected-attribute", "static-id"]) {
  it(`compares ${mode} preview semantics`, async () => {
    await fixture(
      "working",
      async (page, fixtureRow) => {
        const preview = '<button aria-describedby="_R_2_ _R_3_">Load</button><p id="_R_2_">Status</p><p id="_R_3_">Details</p><select aria-label="Speed"><option value="fast">Fast</option><option value="slow" selected="">Slow</option></select><span id="fixed-id">Fixed</span>';
        const scene = { ...fixtureRow.scenes[0], expected: { ...fixtureRow.scenes[0].expected, preview } };
        await page.evaluate(
          ({ preview, mode }) => {
            const example = document.querySelector("[data-learning-preview]");
            example.querySelectorAll("[data-learning-target], [data-learning-observation]").forEach((node) => node.remove());
            example.insertAdjacentHTML("beforeend", preview);
            if (mode !== "controlled-select") {
              example.querySelectorAll("[id]").forEach((node) => {
                node.id = node.id.replace("_R_2_", "_r_u_").replace("_R_3_", "_r_v_");
              });
              example.querySelector("button").setAttribute("aria-describedby", "_r_u_ _r_v_");
            }
            if (mode !== "generated-ids") {
              if (mode !== "stale-selected-attribute") example.querySelector("option[selected]").removeAttribute("selected");
              example.querySelector("select").value = mode === "wrong-selection" || mode === "stale-selected-attribute" ? "fast" : "slow";
            }
            if (mode === "broken-reference") example.querySelector("button").setAttribute("aria-describedby", "_r_t_ _r_v_");
            if (mode === "miswired-reference") example.querySelector("button").setAttribute("aria-describedby", "_r_v_ _r_v_");
            if (mode === "reordered-references") example.querySelector("button").setAttribute("aria-describedby", "_r_v_ _r_u_");
            if (mode === "duplicate-id") example.querySelectorAll("p")[1].id = "_r_u_";
            if (mode === "static-id") example.querySelector("#fixed-id").id = "changed-id";
          },
          { preview, mode },
        );
        const result = await verifyLearningScenes(page, { ...fixtureRow, scenes: [scene] }, { timeout: 250 }).then(
          (scenes) => ({ scenes }),
          (error) => ({ error }),
        );
        if (["generated-ids", "controlled-select", "both"].includes(mode)) expect(result.scenes).toEqual(["one"]);
        else {
          expect(result.error).toBeInstanceOf(Error);
          expect(result.error.actual.previewMismatch).not.toEqual(null);
        }
      },
      true,
    );
  }, 15000);
}

for (const mode of ["working", "wrong-rule", "missing-class"]) {
  it(`checks ${mode} loaded icon evidence`, async () => {
    const page = await browser.newPage();
    const scene = { key: "icon", defaults: { scene: "icon", icon: "one" }, expected: { code: '<span className="icon:fixture-one" />', css: '.icon\\:fixture-one{background:url("data:image/svg+xml,one")}', tokens: ["icon:fixture-one"] } };
    try {
      await page.setContent(
        '<div data-icon-catalog="icon:fixture"><section id="selected-icon"><style data-icon-preview-css="icon:fixture-one"></style><span data-icon-preview="one" style="display:block;width:20px;height:20px"></span><code data-icon-class>icon:fixture-one</code><button>Usage code</button><button>Generated CSS</button><pre><span><span>1</span><span></span></span></pre></section></div>',
      );
      await page.evaluate(
        ({ scene, mode }) => {
          const catalog = document.querySelector("[data-icon-catalog]");
          catalog.dataset.learningScene = scene.key;
          catalog.dataset.learningArgs = JSON.stringify(scene.defaults);
          const rule = mode === "wrong-rule" ? '.icon\\:fixture-one{background:url("data:image/svg+xml,two")}' : scene.expected.css;
          document.querySelector("style").textContent = rule;
          document.querySelector("[data-icon-preview]").className = mode === "missing-class" ? "icon:fixture-two" : scene.expected.tokens[0];
          const code = document.querySelector("pre > span > span:last-child");
          code.textContent = `${scene.expected.code}\n`;
          const buttons = document.querySelectorAll("button");
          buttons[0].onclick = () => {
            code.textContent = `${scene.expected.code}\n`;
          };
          buttons[1].onclick = () => {
            code.textContent = `${rule}\n`;
          };
        },
        { scene, mode },
      );
      const result = await verifyLearningScenes(page, { id: "icons-fixture", form: "interactive", section: "icons", scenes: [scene] }, { timeout: 250 }).then(
        (scenes) => ({ scenes }),
        (error) => ({ error }),
      );
      if (mode === "working") expect(result.scenes).toEqual(["icon"]);
      else {
        expect(result.error).toBeInstanceOf(Error);
        expect(result.error.message).toContain("icons-fixture");
      }
    } finally {
      await page.close();
    }
  }, 15000);
}

for (const mode of ["working", "stale-body", "stale-language"]) {
  it(`checks ${mode} isolated root-language content`, async () => {
    const page = await browser.newPage();
    const scene = {
      key: "root-language",
      defaults: { scene: "root-language", rootLanguage: "zh-CN" },
      expected: {
        code: '<html lang="zh-CN"><head><link rel="stylesheet" href="./generated.css"></head><body class="m:0"><div class="p:4">Language sample</div></body></html>',
        css: ".p\\:4{padding:16px}",
        tokens: ["p:4"],
        preview: '<div class="sample"><output class="note" data-learning-language-status="">Loading isolated document.</output></div>',
      },
    };
    const row = { id: "standard-bases--condition", form: "interactive", section: "standard", scenes: [scene] };
    try {
      await page.setContent('<section data-learning-workbench="standard-bases--condition"><button role="tab">Usage code</button><div data-learning-code><pre><span><span>1</span><span></span></span></pre></div><div data-learning-preview></div></section>');
      await page.evaluate(
        ({ scene, mode }) => {
          const workbench = document.querySelector("[data-learning-workbench]");
          workbench.dataset.learningScene = scene.key;
          workbench.dataset.learningArgs = JSON.stringify(scene.defaults);
          document.querySelector("pre > span > span:last-child").textContent = `${scene.expected.code}\n`;
          const preview = document.querySelector("[data-learning-preview]");
          preview.dataset.learningScene = scene.key;
          preview.innerHTML = `<style>${scene.expected.css}</style><span data-learning-token><code>p:4</code></span>${scene.expected.preview}`;
          const iframe = document.createElement("iframe");
          iframe.title = "Isolated root language sample";
          iframe.setAttribute("sandbox", "allow-same-origin");
          let source = scene.expected.code.replace('<link rel="stylesheet" href="./generated.css">', `<style>${scene.expected.css}</style>`).replace('<div class="p:4">', '<div class="p:4" data-learning-language-target>');
          if (mode === "stale-body") source = source.replace('class="p:4"', 'class="p:8"');
          if (mode === "stale-language") source = source.replace('lang="zh-CN"', 'lang="en"');
          iframe.srcdoc = source;
          preview.querySelector(".sample").prepend(iframe);
          preview.querySelector("output").textContent = "Isolated html lang measurement";
        },
        { scene, mode },
      );
      const result = await verifyLearningScenes(page, row, { timeout: 500 }).then(
        (scenes) => ({ scenes }),
        (error) => ({ error }),
      );
      if (mode === "working") expect(result.scenes).toEqual(["root-language"]);
      else {
        expect(result.error).toBeInstanceOf(Error);
        expect(result.error.actual.isolatedMismatch).not.toEqual(null);
      }
    } finally {
      await page.close();
    }
  }, 15000);
}

for (const mode of ["supported", "unsupported", "stale-supported", "stale-unsupported", "other-row", "other-scene"]) {
  it(`checks ${mode} animation capability status`, async () => {
    await fixture(
      "working",
      async (page, fixtureRow) => {
        const supported = mode === "supported" || mode === "stale-unsupported";
        const supportedText = "This time-based animation has zero duration; no motion is visible.";
        const unsupportedText = "This browser does not support this duration value. Any motion shown is the animation shorthand fallback, not this duration.";
        const id = mode === "other-row" ? "another-animation" : "standard-animations--animation-duration";
        const key = mode === "other-scene" ? "milliseconds" : "auto-time";
        const scene = { ...fixtureRow.scenes[0], key, defaults: { scene: key, durationValue: "auto", animationPaused: false }, expected: { ...fixtureRow.scenes[0].expected, preview: `${fixtureRow.scenes[0].expected.preview}<output aria-live="polite" data-learning-motion-status="">${supportedText}</output>` } };
        const actualText = mode === "stale-supported" ? supportedText : mode === "stale-unsupported" ? unsupportedText : supported ? supportedText : unsupportedText;
        await page.evaluate(
          ({ id, scene, supported, actualText }) => {
            const original = CSS.supports.bind(CSS);
            CSS.supports = (property, value) => (property === "animation-duration" && value === "auto" ? supported : original(property, value));
            const workbench = document.querySelector("[data-learning-workbench]");
            workbench.dataset.learningWorkbench = id;
            workbench.dataset.learningScene = scene.key;
            workbench.dataset.learningArgs = JSON.stringify(scene.defaults);
            const preview = document.querySelector("[data-learning-preview]");
            preview.dataset.learningScene = scene.key;
            preview.insertAdjacentHTML("beforeend", `<output aria-live="polite" data-learning-motion-status="">${actualText}</output>`);
          },
          { id, scene, supported, actualText },
        );
        const result = await verifyLearningScenes(page, { ...fixtureRow, id, scenes: [scene] }, { timeout: 250 }).then(
          (scenes) => ({ scenes }),
          (error) => ({ error }),
        );
        if (mode === "supported" || mode === "unsupported") expect(result.scenes).toEqual([key]);
        else {
          expect(result.error).toBeInstanceOf(Error);
          expect(result.error.message).toContain("rendered scene");
        }
      },
      true,
    );
  }, 15000);
}
