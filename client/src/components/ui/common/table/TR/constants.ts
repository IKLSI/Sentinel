export const rowSx = (selected: boolean, clickable: boolean) =>
  ({
    cursor: clickable ? "pointer" : undefined,
    "& > td": selected ? { background: "var(--s2)" } : undefined,
  }) as const;
