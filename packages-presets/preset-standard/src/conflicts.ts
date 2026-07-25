import type { ConflictMeta } from "@teacss/classes";
import { interactionOverlaps } from "./conflicts/interaction";
import { layoutOverlaps } from "./conflicts/layout";
import { typographyOverlaps } from "./conflicts/typography";
import { conflictKeywords, visualOverlaps } from "./conflicts/visual";

export const conflicts: ConflictMeta = {
  keywords: conflictKeywords,
  overlaps: {
    ...layoutOverlaps,
    ...typographyOverlaps,
    ...visualOverlaps,
    ...interactionOverlaps,
  },
};
