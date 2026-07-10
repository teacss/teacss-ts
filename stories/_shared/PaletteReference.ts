type PaletteValueRow = {
  className: string;
  value: string;
};

export type PaletteSwatchRow<TRow extends PaletteValueRow = PaletteValueRow> = TRow & {
  family: string;
  step: string;
};

export function parsePaletteSwatch<TRow extends PaletteValueRow>(row: TRow): PaletteSwatchRow<TRow> | null {
  const dash = row.value.lastIndexOf("-");
  if (dash <= 0) return null;

  const family = row.value.slice(0, dash);
  const step = row.value.slice(dash + 1);
  if (!/^\d+$/.test(step)) return null;

  return { ...row, family, step };
}

export function groupPaletteRows<TRow extends PaletteValueRow>(rows: readonly TRow[]) {
  const groups = new Map<string, PaletteSwatchRow<TRow>[]>();
  const special: TRow[] = [];

  for (const row of rows) {
    const swatchRow = parsePaletteSwatch(row);
    if (!swatchRow) {
      special.push(row);
      continue;
    }

    const familyRows = groups.get(swatchRow.family);
    if (familyRows) familyRows.push(swatchRow);
    else groups.set(swatchRow.family, [swatchRow]);
  }

  return {
    palettes: Array.from(groups, ([family, familyRows]) => ({ family, rows: familyRows })),
    special,
  };
}
