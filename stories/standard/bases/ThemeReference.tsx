import { DemoCanvas } from "@teacss/storybooks/standard/DemoCanvas";

const definition = `@presets "standard";
@custom {
  --color-brand-500: #0f766e;
  --radius-4x: 0.75rem;
}
@custom dark { --color-brand-500: #2dd4bf; }
@primary "gray,gold,red,blue";
@teacss;`;

export function ThemeReference() {
  return (
    <DemoCanvas title="theme" intro="Configure global scales with @custom and color overrides with @custom dark. Select palettes independently through seven role attributes; data-css-mode selects the color mode." examplesNote="Global scales, mode colors and selectable role palettes have separate responsibilities.">
      <pre className="m:0 p:4 font-family:mono font-size:2x white-space:pre-wrap">
        <code>{definition}</code>
      </pre>
      <p>Standard owns physical and role color scales. Define your own semantic variables or enable Official for its defaults. Palette selection changes colors; it does not switch spacing, radii or shadow templates.</p>
      <a className="text-color:primary-900 decoration-line:underline" href="/?path=/story/standard-bases--role-colors">
        Explore role palettes and root fallback
      </a>
      <p>
        <a href="https://www.w3.org/TR/css-variables-1/" target="_blank" rel="noreferrer">
          W3C CSS custom properties
        </a>
      </p>
    </DemoCanvas>
  );
}
