import type { SvgIconComponent } from "@mui/icons-material";
import AutoFixHighOutlined from "@mui/icons-material/AutoFixHighOutlined";
import BugReportOutlined from "@mui/icons-material/BugReportOutlined";
import BuildOutlined from "@mui/icons-material/BuildOutlined";
import HelpOutlineOutlined from "@mui/icons-material/HelpOutlineOutlined";
import SecurityOutlined from "@mui/icons-material/SecurityOutlined";
import SpeedOutlined from "@mui/icons-material/SpeedOutlined";
import type { Translate } from "@/contexts/I18nContext";
import { TicketPriority, TicketStatus, TicketType } from "@/enums";

export const TICKET_STATUSES: TicketStatus[] = [
  TicketStatus.New,
  TicketStatus.InProgress,
  TicketStatus.Testing,
  TicketStatus.Resolved,
  TicketStatus.Closed,
];

export const TICKET_PRIORITIES: TicketPriority[] =
  Object.values(TicketPriority);

export const TICKET_TYPES: TicketType[] = Object.values(TicketType);

export const STATUS_LABEL_KEYS: Record<TicketStatus, string> = {
  [TicketStatus.New]: "tickets.status.new",
  [TicketStatus.InProgress]: "tickets.status.in_progress",
  [TicketStatus.Testing]: "tickets.status.testing",
  [TicketStatus.Resolved]: "tickets.status.resolved",
  [TicketStatus.Closed]: "tickets.status.closed",
};

export const PRIORITY_LABEL_KEYS: Record<TicketPriority, string> = {
  [TicketPriority.Critical]: "tickets.priority.critical",
  [TicketPriority.High]: "tickets.priority.high",
  [TicketPriority.Medium]: "tickets.priority.medium",
  [TicketPriority.Low]: "tickets.priority.low",
};

export const TYPE_LABEL_KEYS: Record<TicketType, string> = {
  [TicketType.Bug]: "tickets.type.bug",
  [TicketType.Feature]: "tickets.type.feature",
  [TicketType.Security]: "tickets.type.security",
  [TicketType.Performance]: "tickets.type.performance",
  [TicketType.Maintenance]: "tickets.type.maintenance",
  [TicketType.Question]: "tickets.type.question",
};

export const TYPE_ICONS: Record<TicketType, SvgIconComponent> = {
  [TicketType.Bug]: BugReportOutlined,
  [TicketType.Feature]: AutoFixHighOutlined,
  [TicketType.Security]: SecurityOutlined,
  [TicketType.Performance]: SpeedOutlined,
  [TicketType.Maintenance]: BuildOutlined,
  [TicketType.Question]: HelpOutlineOutlined,
};

export const STATUS_TONES: Record<TicketStatus, string> = {
  [TicketStatus.New]: "var(--accent)",
  [TicketStatus.InProgress]: "var(--yellow)",
  [TicketStatus.Testing]: "var(--cyan)",
  [TicketStatus.Resolved]: "var(--green)",
  [TicketStatus.Closed]: "var(--muted2)",
};

export const statusLabel = (t: Translate, status: TicketStatus): string =>
  t(STATUS_LABEL_KEYS[status]);
