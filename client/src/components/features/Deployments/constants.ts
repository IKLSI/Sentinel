import type { SvgIconComponent } from "@mui/icons-material";
import AutoAwesomeOutlined from "@mui/icons-material/AutoAwesomeOutlined";
import BugReportOutlined from "@mui/icons-material/BugReportOutlined";
import BuildOutlined from "@mui/icons-material/BuildOutlined";
import CheckCircleOutlined from "@mui/icons-material/CheckCircleOutlined";
import ErrorOutlineOutlined from "@mui/icons-material/ErrorOutlineOutlined";
import WarningAmberOutlined from "@mui/icons-material/WarningAmberOutlined";
import { ReleaseCommitCategory, ReleaseItemSeverity } from "@/enums";

export const DependencyChangeKind = {
  Upgraded: "Upgraded",
  Added: "Added",
  Downgraded: "Downgraded",
  Removed: "Removed",
} as const;

export const DEPENDENCY_PREVIEW_SIZE = 20;

export const NOTE_CATEGORIES = [
  ReleaseCommitCategory.Feature,
  ReleaseCommitCategory.Fix,
  ReleaseCommitCategory.Maintenance,
] as const;

export const NOTE_CATEGORY_STYLES: Record<
  string,
  { Icon: SvgIconComponent; tone: string }
> = {
  [ReleaseCommitCategory.Feature]: {
    Icon: AutoAwesomeOutlined,
    tone: "var(--accent)",
  },
  [ReleaseCommitCategory.Fix]: { Icon: BugReportOutlined, tone: "var(--teal)" },
  [ReleaseCommitCategory.Maintenance]: {
    Icon: BuildOutlined,
    tone: "var(--muted2)",
  },
};

export const NOTE_CATEGORY_GITMOJI: Record<string, string> = {
  [ReleaseCommitCategory.Feature]: "✨",
  [ReleaseCommitCategory.Fix]: "🐛",
  [ReleaseCommitCategory.Maintenance]: "🔧",
};

export type CheckKind =
  | "DestructiveMigration"
  | "MissingConfiguration"
  | "RiskyMigration"
  | "RemovedConfiguration";

export const CHECK_STEPS: readonly {
  id: string;
  kinds: readonly CheckKind[];
}[] = [
  { id: "Database", kinds: ["DestructiveMigration"] },
  { id: "Configuration", kinds: ["MissingConfiguration"] },
  { id: "Review", kinds: ["RiskyMigration", "RemovedConfiguration"] },
];

export const CHECK_SEVERITY_TONES: Record<ReleaseItemSeverity, string> = {
  [ReleaseItemSeverity.Blocking]: "var(--red)",
  [ReleaseItemSeverity.Warning]: "var(--orange)",
};

export const REVIEW_GRID_COLUMNS = {
  xs: "minmax(0, 1fr)",
  lg: "minmax(0, 2fr) minmax(0, 1fr)",
} as const;

export const VERDICT_STYLES = {
  Blocking: { Icon: ErrorOutlineOutlined, tone: "var(--red)" },
  Warning: { Icon: WarningAmberOutlined, tone: "var(--orange)" },
  Clear: { Icon: CheckCircleOutlined, tone: "var(--green)" },
} as const;
