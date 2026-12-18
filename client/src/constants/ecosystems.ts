const ECOSYSTEM_LABELS: Record<string, string> = {
  Npm: "npm",
  PyPI: "PyPI",
  Composer: "Composer",
  Gem: "RubyGems",
  Maven: "Maven",
  NuGet: "NuGet",
  Go: "Go",
  Cargo: "Cargo",
  Hex: "Hex",
  Pub: "Pub",
  Swift: "Swift",
  CocoaPods: "CocoaPods",
  GitHubActions: "GitHub Actions",
};

export const ecosystemLabel = (ecosystem: string) =>
  ECOSYSTEM_LABELS[ecosystem] ?? ecosystem;
