import { describe, expect, it } from "bun:test";
import { renderStoryNode } from "@teacss/storybooks/testing";
import { Classes, cnDemoClassName } from "./Classes";

function classNameFor(html: string, marker: string): string {
  const element = html.match(new RegExp(`<[^>]+data-recipe-example="${marker}"[^>]*>`))?.[0] ?? "";
  return element.match(/class="([^"]*)"/)?.[1] ?? "";
}

describe("concepts/classes", () => {
  it("composes conditional inputs and keeps the caller override last", () => {
    const className = cnDemoClassName({
      active: true,
      compact: true,
      className: "p-x:4x",
    });

    expect(className.includes("gap:1x")).toEqual(true);
    expect(className.includes("gap:2x")).toEqual(false);
    expect(className.includes("p-x:4x")).toEqual(true);
    expect(className.includes("p-x:2x")).toEqual(false);
    expect(className.includes("bg-color:primary-900")).toEqual(true);
    expect(className.includes("bg-color:neutral-100")).toEqual(false);
    expect(className.includes("text-color:primary-100")).toEqual(true);
  });

  it("renders an inspectable cn result and the combined nine-step usage guide", () => {
    const html = renderStoryNode(<Classes />);

    expect((html.match(/data-learning-step=""/g) ?? []).length).toEqual(9);
    expect((html.match(/data-learning-code=""/g) ?? []).length).toEqual(10);
    expect(html.includes('data-cn-example="interactive"')).toEqual(true);
    expect(html.includes('data-cn-output=""')).toEqual(true);
    expect(html.includes("import")).toEqual(true);
    expect(html.includes("cn")).toEqual(true);
    expect(html.includes("p:invalid")).toEqual(true);
    expect(html.includes("aria-pressed")).toEqual(true);
    expect(html.includes(">recipe</strong>")).toEqual(true);
    expect(html.includes(">defineRecipe</strong>")).toEqual(false);
    expect(html.includes(">dr</strong>")).toEqual(false);
    expect(html.includes("short for")).toEqual(false);
    expect(html.includes("Define default styles")).toEqual(true);
    expect(html.includes("Use a class string in <code>defaults</code>")).toEqual(true);
    expect(html.includes("<code>variants</code> supplies additional styles when a condition is selected.")).toEqual(true);
    expect(html.includes("initial conditions and fills omitted selections")).toEqual(true);
    expect(html.includes("parts")).toEqual(true);
    expect(html.includes("<code>styles</code>")).toEqual(true);
    expect(html.includes("styleKeys")).toEqual(true);
    expect(html.includes("classKeys")).toEqual(true);
    expect(html.includes("A compound uses a <code>className</code> map")).toEqual(true);
    expect(html.includes("append caller <code>className</code>")).toEqual(true);
    expect(html.includes("is reserved as a variant name")).toEqual(true);
    expect(html.includes("ordinary variant name")).toEqual(true);
    expect(html.includes("string or resolvers")).toEqual(true);
    expect(html.includes("class target maps")).toEqual(true);
    expect(html.includes("same mode")).toEqual(true);
    expect(html.includes("VariantProps")).toEqual(true);
    expect(html.includes("ClassProp")).toEqual(true);
    expect(html.includes("extend")).toEqual(true);
    expect(html.includes("@teacss/classes")).toEqual(true);
    expect(html.includes("createDefiner")).toEqual(false);
    expect(html.includes("sharedRecipe")).toEqual(false);
    expect(html.includes("same loaded classes module")).toEqual(true);
    expect(html.includes("defineJoinOnlyRecipe")).toEqual(false);
    expect(html.includes("Core and preset rules remain utilities")).toEqual(true);
  });

  it("renders single-element, multi-element, and inherited-class recipes", () => {
    const html = renderStoryNode(<Classes />);
    const single = classNameFor(html, "single");

    expect(single.includes("d:inline-flex")).toEqual(true);
    expect(single.includes("bg-color:primary-200")).toEqual(true);
    expect(single.includes("font-weight:7x")).toEqual(true);
    expect(single.includes("p-x:3x")).toEqual(true);
    expect(single.includes("p-x:2x")).toEqual(false);
    expect(classNameFor(html, "multi-frame").includes("grid-columns:[auto_minmax(0,1fr)]")).toEqual(true);
    expect(classNameFor(html, "multi-icon").includes("bg-color:success-200")).toEqual(true);
    expect(classNameFor(html, "multi-title").includes("letter-spacing:[0]")).toEqual(true);
    expect(classNameFor(html, "multi-message").includes("letter-spacing:[0]")).toEqual(true);
    expect(classNameFor(html, "multi-frame").includes("letter-spacing:[0]")).toEqual(false);
    expect(classNameFor(html, "extended-button").includes("bg-color:primary-900")).toEqual(true);
    expect(classNameFor(html, "extended-indicator").includes("w:3x")).toEqual(true);
  });

  it("isolates a resolver selection while applying its compound and caller override", () => {
    const html = renderStoryNode(<Classes />);
    const localFrame = classNameFor(html, "local-frame");
    const siblingTitle = classNameFor(html, "local-sibling-title");

    expect(localFrame.includes("bg-color:success-200")).toEqual(true);
    expect(localFrame.includes("p:3")).toEqual(true);
    expect(localFrame.includes("p:4")).toEqual(false);
    expect(localFrame.includes("p:2")).toEqual(false);
    expect(siblingTitle.includes("text-color:success-950")).toEqual(true);
    expect(siblingTitle.includes("text-color:success-900")).toEqual(false);
  });

  it("renders without inline styles or an internal token panel", () => {
    const html = renderStoryNode(<Classes />);

    expect(html.includes("<style")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes("raw token")).toEqual(false);
    expect(html.includes("internal plan")).toEqual(false);
  });
});
