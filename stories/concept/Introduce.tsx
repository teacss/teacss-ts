// concept/introduce - README-aligned introduction for TeaCSS.

import { GuideCard, GuideCode, GuidePage, GuideStep, GuideW3cLink, minimalCssEntryExample } from "../_shared/GuideDocs";

const principles = [
  ["Predictability over brevity", "A model should be able to infer the emitted CSS from the source token."],
  ["Clarity over cleverness", "Classes should be readable first, compact only when that does not hide intent."],
  ["One model over exceptions", "States, breakpoints, relations, and arbitrary selectors share the same @ condition axis."],
] as const;

const skillInstall = ["skills add teacss/skills --skill teacss", "skills update teacss"].join("\n");

const viteExample = ['import { pluginTeacss } from "teacss/vite";', "", "export default {", "  plugins: [pluginTeacss()],", "};"].join("\n");

const appImportExample = 'import "virtual:teacss.css";';

const markupExample = ['<button class="p:4 bg-color:red-500 text-color:white bg-color:red-600@hover">', "  Submit", "</button>", "", '<button class="{p:4;text-color:white;bg-color:red-500}@hover">', "  Submit", "</button>"].join("\n");

export function Introduce() {
  return (
    <GuidePage>
      <header className="guide-header">
        <p className="guide-eyebrow">concept / introduce</p>
        <h1 className="guide-title">introduce</h1>
        <p className="guide-lead">
          TeaCSS is an <span className="guide-strong">LLM-friendly atomic CSS toolkit</span>. Utility classes read like CSS declarations, so humans can review them and large language models can generate, validate, and reason about them with fewer hidden rules. TeaCSS borrows its declaration-shaped mental model from the{" "}
          <GuideW3cLink href="https://www.w3.org/TR/css-syntax-3/">W3C CSS Syntax specification</GuideW3cLink>.
        </p>
      </header>

      <div className="guide-summary">
        <div className="guide-summary-item">
          <span className="guide-summary-label">Audience</span>
          <span className="guide-summary-value">Large language models</span>
          <p className="guide-summary-copy">Design starts with stable output prediction.</p>
        </div>
        <div className="guide-summary-item">
          <span className="guide-summary-label">Shape</span>
          <span className="guide-summary-value">property:value</span>
          <p className="guide-summary-copy">Utilities stay close to ordinary CSS declarations.</p>
        </div>
        <div className="guide-summary-item">
          <span className="guide-summary-label">Conditions</span>
          <span className="guide-summary-value">@ axis</span>
          <p className="guide-summary-copy">State, responsive, relation, and selector logic share one model.</p>
        </div>
        <div className="guide-summary-item">
          <span className="guide-summary-label">Package</span>
          <span className="guide-summary-value">teacss</span>
          <p className="guide-summary-copy">Use the all-in-one package for app-level setup.</p>
        </div>
      </div>

      <GuideStep n={1} title="Start from one idea">
        <p className="guide-p">TeaCSS is designed around a simple rule: utility classes should read like CSS declarations. The syntax is explicit enough that output can be inferred from the token instead of from a list of special cases.</p>
        <GuideCode>{`p:4\nbg-color:red-500\ntext-color:white\nbg-color:red-600@hover\n{p:4;text-color:white;bg-color:red-500}@hover`}</GuideCode>
        <div className="guide-grid">
          <GuideCard title="Readable for humans">Tokens are verbose where it matters, so a reviewer can see the CSS intent without translating a private abbreviation system.</GuideCard>
          <GuideCard title="Predictable for agents">The primary audience is large language models, so every language and design tradeoff is judged by output predictability first.</GuideCard>
          <GuideCard title="Familiar to CSS users">
            The common path is still CSS-shaped: <code>property:value</code>, optional <code>!</code>, then optional <code>@</code> conditions.
          </GuideCard>
        </div>
      </GuideStep>

      <GuideStep n={2} title="Keep the philosophy small">
        <div className="guide-grid">
          {principles.map(([title, copy]) => (
            <GuideCard key={title} title={title}>
              {copy}
            </GuideCard>
          ))}
        </div>
      </GuideStep>

      <GuideStep n={3} title="Install the skill and package">
        <p className="guide-p">The optional TeaCSS skill gives Codex compact, agent-facing instructions. The runtime package gives applications the generator, preset, and build integrations.</p>
        <div className="guide-split">
          <div className="guide-stack">
            <p className="guide-section-label">Codex skill</p>
            <GuideCode>{skillInstall}</GuideCode>
            <p className="guide-note">Restart Codex after installing the skill.</p>
          </div>
          <div className="guide-stack">
            <p className="guide-section-label">Application package</p>
            <GuideCode>{"bun add teacss"}</GuideCode>
          </div>
        </div>
      </GuideStep>

      <GuideStep n={4} title="Wire the CSS entry">
        <p className="guide-p">Use the all-in-one package with a build integration, create a TeaCSS CSS entry, and import the generated virtual stylesheet once from your app entry.</p>
        <div className="guide-split">
          <div className="guide-stack">
            <p className="guide-section-label">Vite integration</p>
            <GuideCode>{viteExample}</GuideCode>
            <p className="guide-section-label">App import</p>
            <GuideCode>{appImportExample}</GuideCode>
          </div>
          <div className="guide-stack">
            <p className="guide-section-label">CSS entry</p>
            <GuideCode>{minimalCssEntryExample}</GuideCode>
          </div>
        </div>
      </GuideStep>

      <GuideStep n={5} title="Write utilities in markup">
        <p className="guide-p">Use normal utility tokens for one declaration at a time. Grouped utilities can share the same condition when a repeated state would otherwise obscure the class string.</p>
        <GuideCode>{markupExample}</GuideCode>
        <p className="guide-note">TeaCSS is a little more explicit at the keyboard so it is much more predictable in code review, generation, and maintenance.</p>
      </GuideStep>
    </GuidePage>
  );
}
