import assert from "node:assert/strict";
import { isDeepStrictEqual } from "node:util";

async function observeUntil(read, expected, label, timeout) {
  const limit = Date.now() + timeout;
  let actual;
  do {
    actual = await read();
    if (isDeepStrictEqual(actual, expected)) return actual;
    await new Promise((resolve) => setTimeout(resolve, 25));
  } while (Date.now() < limit);
  assert.deepEqual(actual, expected, label);
}

function codeText(element) {
  return [...element.querySelectorAll("pre > span > span:last-child")]
    .map((line) => line.textContent.replace(/\n$/, ""))
    .join("\n")
    .replace(/\r\n/g, "\n");
}

export async function verifyLearningScenes(page, row, { timeout = 20000 } = {}) {
  if (row.form === "guide") {
    assert.equal(row.scenes.length, 0, `${row.id} guide scenes`);
    return [];
  }
  assert.ok(row.scenes.length, `${row.id} has declared scenes`);
  if (row.section === "icons") {
    assert.equal(row.scenes.length, 1, `${row.id} needs a scene selector before adding icon scenes`);
    const scene = row.scenes[0];
    const catalog = page.locator("[data-icon-catalog]");
    const details = catalog.locator("#selected-icon");
    await details.locator("[data-icon-preview]").waitFor({ state: "visible", timeout });
    await details.getByRole("button", { name: "Usage code", exact: true }).click();
    const observed = await observeUntil(
      async () => ({
        scene: await catalog.getAttribute("data-learning-scene"),
        args: JSON.parse(await catalog.getAttribute("data-learning-args")),
        icon: await details.locator("[data-icon-preview]").getAttribute("data-icon-preview"),
        tokens: await details.locator("[data-icon-class]").allTextContents(),
        code: await details.evaluate(codeText),
      }),
      { scene: scene.key, args: scene.defaults, icon: scene.defaults.icon, tokens: scene.expected.tokens, code: scene.expected.code },
      `${row.id} loaded icon`,
      timeout,
    );
    const style = details.locator("style[data-icon-preview-css]");
    assert.equal(await style.getAttribute("data-icon-preview-css"), observed.tokens[0]);
    const rule = await style.textContent();
    assert.equal(rule, scene.expected.css, `${row.id} loaded icon rule`);
    assert.equal(await details.locator("[data-icon-preview]").evaluate((element, token) => element.classList.contains(token), observed.tokens[0]), true, `${row.id} preview icon class`);
    await details.getByRole("button", { name: "Generated CSS", exact: true }).click();
    await observeUntil(() => details.evaluate(codeText), scene.expected.css.replace(/\r\n/g, "\n"), `${row.id} current icon CSS`, timeout);
    return [observed.scene];
  }
  const workbench = page.locator("[data-learning-workbench]");
  await workbench.waitFor({ state: "visible", timeout });
  assert.equal(await workbench.count(), 1, `${row.id} workbench`);
  const selector = workbench.getByRole("combobox", { name: "Scenario", exact: true });
  const count = await selector.count();
  if (row.scenes.length > 1) assert.equal(count, 1, `${row.id} requires one Scenario selector`);
  assert.ok(count <= 1, `${row.id} has duplicate Scenario selectors`);
  if (count) {
    assert.equal(await selector.isVisible(), true, `${row.id} Scenario is visible`);
    assert.equal(await selector.isEnabled(), true, `${row.id} Scenario is enabled`);
    assert.deepEqual(
      await selector.locator("option").evaluateAll((options) => options.map((option) => option.value)),
      row.scenes.map((scene) => scene.key),
      `${row.id} Scenario options`,
    );
  }
  await workbench.getByRole("tab", { name: "Usage code", exact: true }).click();
  const verified = [];
  for (const scene of row.scenes) {
    if (count) await selector.selectOption(scene.key);
    const preview = workbench.locator("[data-learning-preview]");
    await preview.waitFor({ state: "visible", timeout });
    assert.ok(scene.expected.preview?.length, `${row.id}/${scene.key} expected preview`);
    const observed = await observeUntil(
      () =>
        workbench.evaluate(
          (element, { expectedHtml, isolatedDocument, automaticDuration, css }) => {
            const preview = element.querySelector("[data-learning-preview]");
            const example = preview.querySelector("[data-learning-example]") ?? preview;
            const content = [...example.childNodes].filter((child) => child.nodeType !== Node.ELEMENT_NODE || (child.tagName !== "STYLE" && !child.hasAttribute("data-learning-example-label") && !child.hasAttribute("data-learning-token")));
            const selectedOptions = new WeakMap();
            const generatedId = /^_[Rr]_[0-9a-v]+(?:H[0-9a-v]+)?_$/;
            const idReferences = new Set(["aria-activedescendant", "aria-controls", "aria-describedby", "aria-details", "aria-errormessage", "aria-flowto", "aria-labelledby", "aria-owns", "for", "headers", "list", "form"]);
            function cloneWithState(node) {
              const clone = node.cloneNode(true);
              if (node.nodeType === Node.ELEMENT_NODE) {
                const originals = [node, ...node.querySelectorAll("*")];
                [clone, ...clone.querySelectorAll("*")].forEach((child, index) => {
                  if (child.tagName === "OPTION") selectedOptions.set(child, originals[index].selected);
                });
              }
              return clone;
            }
            function structure(node, ids = new Map()) {
              if (node.nodeType === Node.TEXT_NODE) return node.textContent;
              if (node.nodeType !== Node.ELEMENT_NODE) return null;
              const attributes = [...node.attributes]
                .filter(({ name }) => node.tagName !== "OPTION" || name !== "selected")
                .map(({ name, value }) => {
                  if (name === "style") return [name, node.style.cssText];
                  if (name === "id") return [name, ids.get(value) ?? value];
                  if (idReferences.has(name))
                    return [
                      name,
                      value
                        .trim()
                        .split(/\s+/)
                        .map((id) => ids.get(id) ?? id),
                    ];
                  return [name, value];
                });
              // SSR uses the attribute; controlled client selects use the live property.
              if (node.tagName === "OPTION") attributes.push(["selected", selectedOptions.get(node) ?? node.selected]);
              return [
                node.tagName,
                attributes.sort(([a], [b]) => a.localeCompare(b)),
                [...node.childNodes].map((child) => ((node.matches("output[data-learning-observation]") || (isolatedDocument && node.matches("output[data-learning-language-status]"))) && child.nodeType === Node.TEXT_NODE ? ["measured browser value"] : structure(child, ids))).filter((child) => child !== null),
              ];
            }
            function previewStructure(root) {
              const ids = new Map();
              const seen = new Set();
              const invalid = [];
              root.querySelectorAll("[id]").forEach((node, index) => {
                if (seen.has(node.id)) invalid.push(["duplicate id", node.id]);
                seen.add(node.id);
                // Only React's generated IDs vary across server/client renders.
                if (generatedId.test(node.id)) ids.set(node.id, ["generated id", index]);
              });
              root.querySelectorAll("*").forEach((node) => {
                for (const { name, value } of node.attributes) {
                  if (!idReferences.has(name)) continue;
                  for (const id of value.trim().split(/\s+/)) {
                    if (generatedId.test(id) && !seen.has(id)) invalid.push(["unresolved reference", name, id]);
                  }
                }
              });
              return { nodes: [...root.childNodes].map((node) => structure(node, ids)).filter((child) => child !== null), invalid };
            }
            const template = document.createElement("template");
            template.innerHTML = expectedHtml;
            if (automaticDuration && !CSS.supports("animation-duration", "auto")) {
              template.content.querySelector("output[data-learning-motion-status]").textContent = "This browser does not support this duration value. Any motion shown is the animation shorthand fallback, not this duration.";
            }
            const actualRoot = document.createDocumentFragment();
            actualRoot.append(...content.map(cloneWithState));
            actualRoot.normalize();
            template.content.normalize();
            let isolatedMismatch = null;
            if (isolatedDocument) {
              const expectedDocument = new DOMParser().parseFromString(isolatedDocument, "text/html");
              const iframe = example.querySelector("iframe");
              const body = iframe?.contentDocument?.body ? cloneWithState(iframe.contentDocument.body) : null;
              body?.querySelectorAll("[data-learning-language-target]").forEach((target) => target.removeAttribute("data-learning-language-target"));
              body?.normalize();
              expectedDocument.body.normalize();
              const actual = {
                frames: example.querySelectorAll("iframe").length,
                title: iframe?.title,
                sandbox: iframe?.getAttribute("sandbox"),
                language: iframe?.contentDocument?.documentElement.lang,
                body: body ? structure(body) : null,
                css: [...(iframe?.contentDocument?.head.querySelectorAll("style") ?? [])].some((style) => style.textContent.includes(css)),
              };
              const expected = { frames: 1, title: "Isolated root language sample", sandbox: "allow-same-origin", language: expectedDocument.documentElement.lang, body: structure(expectedDocument.body), css: true };
              if (JSON.stringify(actual) === JSON.stringify(expected)) actualRoot.querySelector("iframe").remove();
              else isolatedMismatch = { actual, expected };
            }
            const actual = previewStructure(actualRoot);
            const expected = previewStructure(template.content);
            return {
              id: element.getAttribute("data-learning-workbench"),
              scene: element.getAttribute("data-learning-scene"),
              args: JSON.parse(element.getAttribute("data-learning-args")),
              selected: element.querySelector('select[aria-label="Scenario"]')?.value ?? null,
              previewScene: preview.getAttribute("data-learning-scene"),
              previewCount: element.querySelectorAll("[data-learning-preview]").length,
              content: content.length > 0,
              isolatedMismatch,
              previewMismatch: !actual.invalid.length && !expected.invalid.length && JSON.stringify(actual) === JSON.stringify(expected) ? null : { actual, expected },
              code: [...element.querySelectorAll("[data-learning-code] pre > span > span:last-child")]
                .map((line) => line.textContent.replace(/\n$/, ""))
                .join("\n")
                .replace(/\r\n/g, "\n"),
              css: preview.querySelector(":scope > style")?.textContent.replace(/\r\n/g, "\n"),
              tokens: [...preview.querySelectorAll("[data-learning-token] code")].map((token) => token.textContent),
            };
          },
          { expectedHtml: scene.expected.preview, isolatedDocument: row.id === "standard-bases--condition" && scene.key === "root-language" ? scene.expected.code : null, automaticDuration: row.id === "standard-animations--animation-duration" && scene.key === "auto-time", css: scene.expected.css },
        ),
      {
        id: row.id,
        scene: scene.key,
        args: scene.defaults,
        selected: count ? scene.key : null,
        previewScene: scene.key,
        previewCount: 1,
        content: true,
        isolatedMismatch: null,
        previewMismatch: null,
        code: scene.expected.code.replace(/\r\n/g, "\n"),
        css: scene.expected.css.replace(/\r\n/g, "\n"),
        tokens: scene.expected.tokens,
      },
      `${row.id}/${scene.key} rendered scene`,
      timeout,
    );
    verified.push(observed.scene);
  }
  return verified;
}
