import { LANDING_SECTION_IDS } from "@/components/features/Landing/constants";

export const PRODUCT_ANCHORS = [
  { id: LANDING_SECTION_IDS.score, labelKey: "landing.footer.score" },
  { id: LANDING_SECTION_IDS.timeline, labelKey: "landing.footer.timeline" },
  { id: LANDING_SECTION_IDS.faq, labelKey: "landing.footer.faq" },
] as const;

export const linkSx = {
  width: "fit-content",
  color: "var(--ink-2)",
  transition: "color .15s",
  "&:hover": { color: "var(--ink)" },
} as const;
