// State looks: how an element appears in one state, with no trigger
// (teacss-rs#863 dropped their look- prefix).
export const stateLooks = ["dimmed", "pressed", "faded", "faded-down", "shown", "offscreen-block-start", "offscreen-block-end", "offscreen-inline-start", "offscreen-inline-end", "ring", "ring-flat", "ring-inset", "ring-solid", "ring-shadow", "ring-shadow-flat"];

// Component state looks: a component's own state appearance, named
// `component--state` and attached by the consumer to its trigger
// (teacss-rs docs/specs/v22.1-official-looks-modifiers-density.md §2.2).
export const componentLooks = ["checkbox--checked", "checkbox--mixed", "collapse--open", "collapse-content--open", "collapse-chevron--open", "filter-choice--collapsed", "radio--checked", "table-sort--ascending", "table-sort--descending", "toast--shown", "toggle--checked"];
