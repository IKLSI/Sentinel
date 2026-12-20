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

export const ECOSYSTEM_LOGO_URLS: Record<string, string> = {
  npm: "/landing/ecosystems/npm.svg",
  PyPI: "/landing/ecosystems/pypi.svg",
  NuGet: "/landing/ecosystems/nuget.svg",
  Maven: "/landing/ecosystems/maven.svg",
  Gradle: "/landing/ecosystems/gradle.svg",
  Composer: "/landing/ecosystems/composer.svg",
  RubyGems: "/landing/ecosystems/rubygems.svg",
  Go: "/landing/ecosystems/go.svg",
  Cargo: "/landing/ecosystems/cargo.svg",
  Hex: "/landing/ecosystems/hex.svg",
  Pub: "/landing/ecosystems/pub.svg",
  Swift: "/landing/ecosystems/swift.svg",
  CocoaPods: "/landing/ecosystems/cocoapods.svg",
  "GitHub Actions": "/landing/ecosystems/github-actions.svg",
};
