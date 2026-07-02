// A few Storybook properties live in W3C/CSSWG specs that are not present in the
// official CSS all-properties index JSON used by w3cCssPropertyLinks.generated.
export const w3cCssManualPropertyLinks: Record<string, string> = {
  "@keyframes": "https://www.w3.org/TR/css-animations-1/#keyframes",
  "backdrop-filter": "https://drafts.csswg.org/filter-effects-2/#propdef-backdrop-filter",
  "font-smooth": "https://www.w3.org/TR/2001/WD-css3-fonts-20010731/#propdef-font-smooth",
  "paint-order": "https://www.w3.org/TR/SVG2/painting.html#PaintOrder",
  "text-rendering": "https://www.w3.org/TR/SVG2/painting.html#TextRendering",
  "touch-action": "https://www.w3.org/TR/pointerevents3/#the-touch-action-css-property",
};
