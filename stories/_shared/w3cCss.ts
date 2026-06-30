import { w3cCssManualPropertyLinks } from "./w3cCssManualLinks";
import { w3cCssPropertyAliases } from "./w3cCssPropertyAliases";
import { w3cCssPropertyLinks as generatedW3cCssPropertyLinks } from "./w3cCssPropertyLinks.generated";

export { w3cCssPropertyAliases } from "./w3cCssPropertyAliases";
export { generatedW3cCssPropertyLinks, w3cCssManualPropertyLinks };
export const w3cCssPropertyLinks: Record<string, string> = {
  ...generatedW3cCssPropertyLinks,
  ...w3cCssManualPropertyLinks,
};

export type W3cCssPropertyReference = {
  property: string;
  url: string;
};

export function resolveW3cCssPropertyForTitle(title: unknown): string | null {
  if (typeof title !== "string") return null;
  const property = Object.hasOwn(w3cCssPropertyAliases, title) ? w3cCssPropertyAliases[title] : title;
  return property ?? null;
}

export function w3cCssPropertyReferenceForTitle(title: unknown): W3cCssPropertyReference | null {
  const property = resolveW3cCssPropertyForTitle(title);
  if (!property) return null;
  const url = w3cCssPropertyLinks[property];
  if (!url) return null;
  return {
    property,
    url,
  };
}
