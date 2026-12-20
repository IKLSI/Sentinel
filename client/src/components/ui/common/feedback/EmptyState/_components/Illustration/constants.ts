import type { EmptyStateTone } from "@/components/ui/common/feedback/types";

export const TONE_COLORS: Record<EmptyStateTone, string> = {
  neutral: "var(--accent)",
  success: "var(--green)",
  danger: "var(--red)",
};

export const BADGE = { x: 40, y: 45, size: 26 };

export const ICON_SIZE = 18;
