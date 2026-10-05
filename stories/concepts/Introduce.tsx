// concepts/introduce - README-aligned introduction for TeaCSS.

import { StoryLink } from "@teacss/storybooks/site";
import { GuideCard, GuideCode, GuideGrid, GuideHeader, GuideLead, GuideNote, GuidePage, GuideParagraph, GuideSectionLabel, GuideSplit, GuideStack, GuideStep, GuideStrong, GuideW3cLink, minimalCssEntryExample } from "@teacss/storybooks/standard/GuideDocs";
import { LibraryOverview } from "./LibraryOverview";

const principles = [
  ["Predictability over brevity", "A model should be able to infer the emitted CSS from the source token."],
  ["Clarity over cleverness", "Classes should be readable first, compact only when that does not hide intent."],
  ["One model over exceptions", "States, breakpoints, relations, and arbitrary selectors share the same @ condition axis."],
] as const;

const skillInstall = ["skills add teacss/skills --skill teacss", "skills update teacss"].join("\n");

const viteExample = ['import { pluginTeacss } from "@teacss/vite";', "", "export default {", "  plugins: [pluginTeacss()],", "};"].join("\n");

const appImportExample = 'import "virtual:teacss.css";';

const markupExample = ['<button class="p:4 bg-color:red-500 text-color:white bg-color:red-600@hover">', "  Submit", "</button>", "", '<button class="{p:4;text-color:white;bg-color:red-500}@hover">', "  Submit", "</button>"].join("\n");

export function Introduce() {
  return (
    <GuidePage>
      <GuideHeader eyebrow="A predictable language for styles" title="introduce">
        <GuideLead>
          TeaCSS is an <GuideStrong>LLM-friendly atomic CSS toolkit</GuideStrong>. Read a class, predict its CSS, and use the same vocabulary from your first utility to a complete interface. Its declaration-shaped syntax follows the{" "}
          <GuideW3cLink href="https://www.w3.org/TR/css-syntax-3/">W3C CSS Syntax specification</GuideW3cLink>.
        </GuideLead>
        <div className="d:flex flex-wrap:wrap align-items:center gap:3 m-t:2">
          <StoryLink storyId="concepts-installation--installation" className="d:inline-flex align-items:center gap:3 p-y:3 p-x:5 rd:3x bg-color:primary-900 text-color:primary-100 bg-color:primary-950@hover decoration-line:none font-size:2x font-weight:6x outline-offset:4">
            Get started <span aria-hidden="true">→</span>
          </StoryLink>
          <StoryLink storyId="concepts-syntax--syntax" className="d:inline-flex align-items:center p-y:3 p-x:5 rd:3x border-width:1 border-color:neutral-500 text-color:neutral-950 bg-color:neutral-150@hover decoration-line:none font-size:2x font-weight:6x outline-offset:4">
            Read the syntax
          </StoryLink>
        </div>
      </GuideHeader>

      <LibraryOverview />

      <GuideStep n={1} title="Start from one idea">
        <GuideParagraph>TeaCSS is designed around a simple rule: utility classes should read like CSS declarations. The syntax is explicit enough that output can be inferred from the token instead of from a list of special cases.</GuideParagraph>
        <GuideCode>{`p:4\nbg-color:red-500\ntext-color:white\nbg-color:red-600@hover\n{p:4;text-color:white;bg-color:red-500}@hover`}</GuideCode>
        <GuideGrid>
          <GuideCard title="Readable for humans">Tokens are verbose where it matters, so a reviewer can see the CSS intent without translating a private abbreviation system.</GuideCard>
          <GuideCard title="Predictable for agents">The primary audience is large language models, so every language and design tradeoff is judged by output predictability first.</GuideCard>
          <GuideCard title="Familiar to CSS users">
            The common path is still CSS-shaped: <code>property:value</code>, optional <code>!</code>, then optional <code>@</code> conditions.
          </GuideCard>
        </GuideGrid>
      </GuideStep>

      <GuideStep n={2} title="Keep the philosophy small">
        <GuideGrid>
          {principles.map(([title, copy]) => (
            <GuideCard key={title} title={title}>
              {copy}
            </GuideCard>
          ))}
        </GuideGrid>
      </GuideStep>

      <GuideStep n={3} title="Install the skill and package">
        <GuideParagraph>
          The optional TeaCSS skill gives Codex compact, agent-facing instructions. Install the <code>teacss</code> development tool and the build adapter your application uses. Install <code>@teacss/classes</code> separately if components use runtime class helpers.
        </GuideParagraph>
        <GuideSplit>
          <GuideStack>
            <GuideSectionLabel>Codex skill</GuideSectionLabel>
            <GuideCode>{skillInstall}</GuideCode>
            <GuideNote>Restart Codex after installing the skill.</GuideNote>
          </GuideStack>
          <GuideStack>
            <GuideSectionLabel>Development packages</GuideSectionLabel>
            <GuideCode>{"bun add -d teacss @teacss/vite vite"}</GuideCode>
          </GuideStack>
        </GuideSplit>
      </GuideStep>

      <GuideStep n={4} title="Wire the CSS entry">
        <GuideParagraph>
          Use a direct <code>@teacss/*</code> build adapter with the <code>teacss</code> development tool, create a TeaCSS CSS entry, and import the generated virtual stylesheet once from your app entry.
        </GuideParagraph>
        <GuideSplit>
          <GuideStack>
            <GuideSectionLabel>Vite integration</GuideSectionLabel>
            <GuideCode>{viteExample}</GuideCode>
            <GuideSectionLabel>App import</GuideSectionLabel>
            <GuideCode>{appImportExample}</GuideCode>
          </GuideStack>
          <GuideStack>
            <GuideSectionLabel>CSS entry</GuideSectionLabel>
            <GuideCode>{minimalCssEntryExample}</GuideCode>
          </GuideStack>
        </GuideSplit>
      </GuideStep>

      <GuideStep n={5} title="Write utilities in markup">
        <GuideParagraph>Use normal utility tokens for one declaration at a time. Grouped utilities can share the same condition when a repeated state would otherwise obscure the class string.</GuideParagraph>
        <GuideCode>{markupExample}</GuideCode>
        <GuideNote>TeaCSS is a little more explicit at the keyboard so it is much more predictable in code review, generation, and maintenance.</GuideNote>
      </GuideStep>
    </GuidePage>
  );
}
