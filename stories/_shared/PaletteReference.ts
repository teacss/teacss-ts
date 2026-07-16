type PaletteValueRow = {
  className: string;
  value: string;
};

export type PaletteSwatchRow<TRow = PaletteValueRow> = TRow & {
  family: string;
  step: string;
};

function paletteIdentity(value: string) {
  const dash = value.lastIndexOf("-");
  if (dash <= 0) return null;

  const family = value.slice(0, dash);
  const step = value.slice(dash + 1);
  return /^\d+$/.test(step) ? { family, step } : null;
}

export function parsePaletteSwatch<TRow extends PaletteValueRow>(row: TRow): PaletteSwatchRow<TRow> | null {
  const identity = paletteIdentity(row.value);
  return identity == null ? null : { ...row, ...identity };
}

function groupParsedPaletteRows<TRow>(rows: readonly TRow[], parse: (row: TRow) => PaletteSwatchRow<TRow> | null) {
  const groups = new Map<string, PaletteSwatchRow<TRow>[]>();
  const special: TRow[] = [];

  for (const row of rows) {
    const swatchRow = parse(row);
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

export function groupPaletteRows<TRow extends PaletteValueRow>(rows: readonly TRow[]) {
  return groupParsedPaletteRows(rows, parsePaletteSwatch);
}

export function groupCssBackedPaletteRows<TRow>(rows: readonly TRow[], valueFor: (row: TRow) => string, cssFor: (row: TRow) => string | undefined) {
  return groupParsedPaletteRows(rows, (row) => {
    const identity = paletteIdentity(valueFor(row));
    if (identity == null) return null;

    const colorVariable = cssFor(row)?.match(/var\(--color-([a-z0-9-]+)-(\d+)\)/);
    if (colorVariable?.[1] !== identity.family || colorVariable[2] !== identity.step) return null;
    return { ...row, ...identity };
  });
}
