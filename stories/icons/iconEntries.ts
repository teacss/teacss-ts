import type { IconifyJSON } from "@iconify/types";

export interface IconEntry {
  /** Icon id within the collection, as written after the collection prefix. */
  name: string;
  /** Raw SVG markup for the catalog grid. Actual utilities come from the preset. */
  body: string;
  /** The id this entry is an alias of, when it is one. */
  aliasOf?: string;
}

/** The catalog and generated rule manifest share the same visible names. */
export function collectionEntries(collection: IconifyJSON): IconEntry[] {
  const entries: IconEntry[] = [];
  for (const [name, icon] of Object.entries(collection.icons)) {
    if ((icon as { hidden?: boolean }).hidden) continue;
    entries.push({ name, body: icon.body });
  }
  for (const [name, alias] of Object.entries(collection.aliases ?? {})) {
    const parent = collection.icons[alias.parent];
    if (!parent || (parent as { hidden?: boolean }).hidden) continue;
    entries.push({ name, body: parent.body, aliasOf: alias.parent });
  }
  return entries.sort((left, right) => left.name.localeCompare(right.name, "en"));
}
