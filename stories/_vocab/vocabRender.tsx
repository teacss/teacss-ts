import type { ComponentType } from "react";
import { VocabTable, type VocabRow } from "./VocabTable";
import tables from "./tables.generated.json";

const tableData = tables as Record<string, VocabRow[]>;

// Story render for a `rules/<category>` page: the demo above its generated
// class -> emitted-CSS reference table.
export function vocabRender(category: string, Demo: ComponentType) {
  return () => (
    <>
      <Demo />
      <VocabTable rows={tableData[category]} />
    </>
  );
}
