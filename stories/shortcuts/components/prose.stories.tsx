import { specimenRow, VariantGrid } from "@teacss/storybooks";
import preview from "#.storybook/preview";

const rows = [
  specimenRow("prose", [
    {
      caption: "prose — readable measure, resilient wrapping and semantic rhythm for long-form content",
      node: (
        <article className="prose">
          <h1>Designing readable documentation</h1>
          <p>Good documentation gives readers a clear path from intent to a working result.</p>
          <h2>Keep the structure semantic</h2>
          <p>
            Use headings, paragraphs, lists, links and code for the roles they already express. Follow the <a href="#prose-workflow">publishing workflow</a> below.
          </p>
          <ul>
            <li>Lead with the outcome.</li>
            <li>Keep examples focused.</li>
            <li>Make the next action obvious.</li>
          </ul>
          <h2 id="prose-workflow">Publishing workflow</h2>
          <ol>
            <li>Draft the explanation.</li>
            <li>Check the working example.</li>
            <li>Publish the result.</li>
          </ol>
          <blockquote>
            <p>Readable content is part of the interface.</p>
          </blockquote>
        </article>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "shortcuts/components",
  component: VariantGrid,
  args: { rows },
});

export const Prose = meta.story({ name: "prose" });
