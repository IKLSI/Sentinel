export const LINKS_BREAKPOINT = "@media (min-width:1060px)";

export const WIDE_BREAKPOINT = "@media (min-width:1280px)";

export const FOCUS_RING = {
  outline: "2px solid var(--ink)",
  outlineOffset: "2px",
};

const PILL_BACKGROUND =
  "linear-gradient(180deg, color-mix(in srgb, var(--on-dark) 92%, transparent), color-mix(in srgb, var(--on-dark) 74%, transparent))";

const pillShadow = (scrolled: boolean) =>
  scrolled
    ? "inset 0 1px 0 color-mix(in srgb, var(--on-dark) 90%, transparent), 0 0 0 1px color-mix(in srgb, var(--ink) 7%, transparent), 0 18px 40px -18px color-mix(in srgb, var(--night) 32%, transparent)"
    : "inset 0 1px 0 color-mix(in srgb, var(--on-dark) 90%, transparent), 0 0 0 1px color-mix(in srgb, var(--ink) 6%, transparent), 0 1px 2px color-mix(in srgb, var(--ink) 4%, transparent), 0 12px 32px -16px color-mix(in srgb, var(--night) 22%, transparent)";

export const pillSx = (scrolled: boolean) =>
  ({
    pointerEvents: "auto",
    height: 56,
    boxSizing: "border-box",
    borderRadius: "22px",
    background: PILL_BACKGROUND,
    backdropFilter: "saturate(1.8) blur(16px)",
    WebkitBackdropFilter: "saturate(1.8) blur(16px)",
    boxShadow: pillShadow(scrolled),
    transition: "box-shadow .3s",
    "@media (prefers-reduced-motion: reduce)": { transition: "none" },
  }) as const;
