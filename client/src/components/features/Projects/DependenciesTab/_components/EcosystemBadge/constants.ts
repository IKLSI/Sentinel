export const ECOSYSTEM_COLORS: Record<string, string> = {
  Npm: "var(--eco-npm)",
  PyPI: "var(--eco-pypi)",
  Composer: "var(--eco-composer)",
  Gem: "var(--eco-gem)",
  Maven: "var(--eco-maven)",
  NuGet: "var(--eco-nuget)",
  Go: "var(--eco-go)",
  Cargo: "var(--eco-cargo)",
  Hex: "var(--eco-hex)",
  Pub: "var(--eco-pub)",
  Swift: "var(--eco-swift)",
  CocoaPods: "var(--eco-cocoapods)",
  GitHubActions: "var(--text)",
};

export const FALLBACK_COLOR = "var(--muted2)";

export const badgeSx = {
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
  fontSize: "12.5px",
  fontWeight: 500,
  color: "var(--text-secondary)",
  whiteSpace: "nowrap",
} as const;

export const logoSx = (logoUrl: string, color: string) =>
  ({
    flexShrink: 0,
    width: 16,
    height: 16,
    background: color,
    mask: `url("${logoUrl}") center / contain no-repeat`,
  }) as const;
