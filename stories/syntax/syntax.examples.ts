// Authored input for the concept/Syntax demo. Each section lists representative
// tokens for one part of the language; `scripts/gen-syntax.mjs` runs every token
// through the real language-service tokenizer (`getTokenSegments`) and writes the
// decomposed, role-tagged segments to `segments.generated.json`, which
// `SyntaxReference.tsx` colors. Keep this list and the generated JSON in the same
// commit (run `bun run gen:syntax`).

export type SyntaxSection = { label: string; tokens: string[] };

export const SECTIONS: SyntaxSection[] = [
  { label: "Declarations & values", tokens: ["p:4", "m:-2", "bg-color:red-500", "text-align:center", "font-weight:bold", "z-index:10", "w:1.5", "text-color:#fff", "bg-color:red-500/50", "opacity:50"] },
  { label: "Arbitrary values  [ ]", tokens: ["m:[10px]", "m:[1rem_2rem]", "border:[1px_solid_red]", "grid-columns:[1fr_2fr]", "font-size:[var(--x)]"] },
  { label: "Important & variables", tokens: ["bg-color:red-500!", "p:4!", "m:$gap", "m:$gap|1rem", "text-color:$brand|red", "$size:2.5rem", "$brand:#0f766e"] },
  { label: "Display and explicit-value utilities", tokens: ["d:flex", "d:block", "d:grid", "d:none", "text-overflow:truncate", "font-style:italic", "position:relative"] },
  {
    label: "Pseudo-classes",
    tokens: ["bg-color:red-500@hover", "bg-color:red-500@focus", "bg-color:red-500@active", "bg-color:red-500@checked", "bg-color:red-500@disabled", "bg-color:red-500@first", "bg-color:red-500@last", "bg-color:red-500@odd", "bg-color:red-500@empty", "bg-color:red-500@required", "bg-color:red-500@focus-visible"],
  },
  { label: "Pseudo-class functions  ( )", tokens: ["bg-color:red-500@nth-[2n+1]", "bg-color:red-500@nth-of-type-[odd]", "bg-color:red-500@nth-last-[3]"] },
  { label: "Element state", tokens: ["bg-color:red-500@open", "bg-color:red-500@inert"] },
  { label: "Pseudo-elements  ::", tokens: ["bg-color:red-500@::before", "bg-color:red-500@::after", "bg-color:red-500@::placeholder", "bg-color:red-500@::selection", "bg-color:red-500@::marker"] },
  { label: "Own class / id & combinators", tokens: ["bg-color:red-500@.is-active", "bg-color:red-500@#main", "bg-color:red-500@>li", "bg-color:red-500@+span", "bg-color:red-500@~p", "bg-color:red-500@_p", "bg-color:red-500@>*", "bg-color:red-500@_*"] },
  { label: "Relations: group / peer / in", tokens: ["bg-color:red-500@group-hover", "bg-color:red-500@group-hover/card", "bg-color:red-500@group-has-[a]", "bg-color:red-500@peer-checked", "bg-color:red-500@peer-aria-[expanded=true]", "bg-color:red-500@in-focus"] },
  { label: "Attributes: aria / data", tokens: ["bg-color:red-500@aria-checked", "bg-color:red-500@aria-[expanded=true]", "bg-color:red-500@data-active", "bg-color:red-500@data-[size=large]"] },
  { label: "Direction & media / mode", tokens: ["bg-color:red-500@rtl", "bg-color:red-500@ltr", "bg-color:red-500@dark", "bg-color:red-500@light", "bg-color:red-500@motion-reduce", "bg-color:red-500@print", "bg-color:red-500@portrait"] },
  { label: "Responsive breakpoints", tokens: ["p:4@xs", "p:4@sm", "p:4@md", "p:4@lg", "p:4@xl", "p:4@max-md", "p:4@min-[600px]"] },
  { label: "Container queries", tokens: ["p:4@container-sm", "p:4@container-lg", "p:4@container-max-sm", "p:4@container-sm/sidebar", "p:4@container-min-[475px]"] },
  { label: "At-rules (pass-through)", tokens: ["bg-color:red-500@media(min-width:600px)", "bg-color:red-500@supports(display:grid)", "bg-color:red-500@container(min-width:30rem)"] },
  { label: "Negation  @!", tokens: ["bg-color:red-500@!disabled", "bg-color:red-500@!hover", "bg-color:red-500@!forced-colors", "bg-color:red-500@!supports(display:grid)"] },
  { label: "Stacked conditions (AND)", tokens: ["bg-color:red-500@hover@md", "text-color:blue-600!@active@disabled@lg", "bg-color:red-500@dark@hover@lg", "p:4@md@hover@::before", "text-color:$brand@group-hover@container-sm", "bg-color:red-500@!disabled@md"] },
  { label: "Multiple relations", tokens: ["bg-color:red-500@>li@+span@~p", "text-color:red-500@.active@#main@::before", "bg-color:red-500@group-hover@peer-checked@hover"] },
  { label: "Variant groups  { ; }", tokens: ["{p:4;text-color:red-500}@hover", "{gap:2;d:flex}@container-sm", "{m:$gap;bg-color:red-500!}@dark@lg", "{p:4;text-color:red-500;d:flex}@hover@md"] },
];
