import { describe, expect, it } from "bun:test";
import { prepareEasingOutput } from "@teacss/rule-helpers/internal/easing";
import { transform } from "lightningcss";

const optimize = (value: string, minify = true) => transform({ filename: "easing.css", code: Buffer.from(`.a{animation-timing-function:${value}}`), minify }).code.toString();

describe("optimizer-safe easing output", () => {
  it("preserves calculated x ranges and y overshoot through repeated Lightning CSS passes", () => {
    const value = prepareEasingOutput("cubic-bezier(calc(-1),-2,calc(2),3)");
    expect(value).toBe("cubic-bezier(clamp(0,calc(-1),1),-2,clamp(0,calc(2),1),3)");
    const first = optimize(value);
    expect(first).toBe(".a{animation-timing-function:cubic-bezier(0,-2,1,3)}");
    expect(transform({ filename: "again.css", code: Buffer.from(first), minify: true }).code.toString()).toBe(first);
    expect(optimize(value, false)).toContain("cubic-bezier(0, -2, 1, 3)");
  });

  it("bounds min/max/clamp and keeps unresolved math for CSS to evaluate", () => {
    expect(optimize(prepareEasingOutput("cubic-bezier(min(-1,2),-2,max(1,2),3)"))).toContain("cubic-bezier(0,-2,1,3)");
    expect(optimize(prepareEasingOutput("cubic-bezier(clamp(-3,-2,-1),0,clamp(2,3,4),1)"))).toContain("cubic-bezier(0,0,1,1)");
    expect(prepareEasingOutput("cubic-bezier(calc(var(--x)),0,calc(1px / 1px),1)")).toBe("cubic-bezier(clamp(0,calc(var(--x)),1),0,clamp(0,calc(1px / 1px),1),1)");
    expect(prepareEasingOutput("cubic-bezier(calc(NaN),0,calc(infinity),1)")).toBe("cubic-bezier(clamp(0,calc(NaN),1),0,clamp(0,calc(infinity),1),1)");
    expect(prepareEasingOutput(prepareEasingOutput("cubic-bezier(calc(-1),0,calc(2),1)"))).toBe(prepareEasingOutput("cubic-bezier(calc(-1),0,calc(2),1)"));
  });

  it("does not repair invalid literals or clamp token substitutions, dimensional values or y", () => {
    expect(prepareEasingOutput("cubic-bezier(-1,calc(-2),2,calc(3))")).toBe("cubic-bezier(-1,calc(-2),2,calc(3))");
    expect(prepareEasingOutput("cubic-bezier(var(--x),-2,env(x),3)")).toBe("cubic-bezier(var(--x),-2,env(x),3)");
    expect(prepareEasingOutput("cubic-bezier(calc(1px),0,calc(100%),1)")).toBe("cubic-bezier(calc(1px),0,calc(100%),1)");
    expect(prepareEasingOutput("cubic-bezier(calc(-1),0,1)")).toBe("cubic-bezier(calc(-1),0,1)");
    expect(prepareEasingOutput("cubic-bezier(calc(-1),0,1,1")).toBe("cubic-bezier(calc(-1),0,1,1");
  });

  it("preserves authored math comments without relying on the preset validator's grammar", () => {
    expect(optimize(prepareEasingOutput("cubic-bezier(calc(-1/**/),-2,calc(2/**/),3)"))).toContain("cubic-bezier(0,-2,1,3)");
    expect(prepareEasingOutput("cubic-bezier(calc(1/**/0),0,1,1)")).toContain("clamp(0,calc(1/**/0),1)");
    expect(prepareEasingOutput("cubic-bezier(calc(-1) + 1,0,1,1)")).toBe("cubic-bezier(calc(-1) + 1,0,1,1)");
    expect(prepareEasingOutput("cubic-bezier(calc(2) * 2,0,1,1)")).toBe("cubic-bezier(calc(2) * 2,0,1,1)");
  });

  it("handles escaped names, comments, lists and shorthand values without touching strings or URLs", () => {
    expect(prepareEasingOutput(String.raw`1s CUBIC-B\65ZIER(/**/calc(-1),-2,calc(2)/**/,3) spin`)).toBe(String.raw`1s CUBIC-B\65ZIER(clamp(0,/**/calc(-1),1),-2,clamp(0,calc(2)/**/,1),3) spin`);
    expect(prepareEasingOutput('"cubic-bezier(calc(-1),0,calc(2),1)"')).toBe('"cubic-bezier(calc(-1),0,calc(2),1)"');
    expect(prepareEasingOutput("url(cubic-bezier(calc(-1),0,calc(2),1))")).toBe("url(cubic-bezier(calc(-1),0,calc(2),1))");
    const conditional = "if(style(--curve:cubic-bezier(calc(-1),0,calc(2),1)):ease;else:linear)";
    expect(prepareEasingOutput(conditional)).toBe(conditional);
    expect(prepareEasingOutput("/*cubic-bezier(calc(-1),0,calc(2),1)*/linear")).toBe("/*cubic-bezier(calc(-1),0,calc(2),1)*/linear");
    expect(prepareEasingOutput("ease,var(--curve,cubic-bezier(calc(-1),0,calc(2),1))")).toBe("ease,var(--curve,cubic-bezier(clamp(0,calc(-1),1),0,clamp(0,calc(2),1),1))");
  });
});
