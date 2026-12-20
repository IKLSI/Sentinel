import { ScanFrequency } from "@/enums";

export const LABEL_KEYS: Record<ScanFrequency, string> = {
  [ScanFrequency.Daily]: "tech_health.scan_frequency.daily",
  [ScanFrequency.Weekly]: "tech_health.scan_frequency.weekly",
  [ScanFrequency.Monthly]: "tech_health.scan_frequency.monthly",
  [ScanFrequency.Manual]: "tech_health.scan_frequency.manual",
};
