import type { SbomFormat } from "@/domains/projects/constants";
import { SBOM_FORMAT } from "@/domains/projects/constants";

export const SBOM_OPTIONS: { format: SbomFormat; labelKey: string }[] = [
  {
    format: SBOM_FORMAT.CycloneDx,
    labelKey: "tech_health.export.sbom_cyclonedx",
  },
  { format: SBOM_FORMAT.Spdx, labelKey: "tech_health.export.sbom_spdx" },
  { format: SBOM_FORMAT.Vex, labelKey: "tech_health.export.sbom_vex" },
];

export const groupHeaderSx = {
  typography: "monoCaption",
  color: "var(--muted)",
  lineHeight: "28px",
  background: "transparent",
} as const;

export const menuIconSx = { fontSize: 17 };

export const menuPaperSx = {
  minWidth: 244,
  mt: "10px",
  overflow: "visible",
  "&::before": {
    content: '""',
    position: "absolute",
    top: 0,
    right: 16,
    width: 10,
    height: 10,
    bgcolor: "background.paper",
    transform: "translateY(-50%) rotate(45deg)",
    borderTop: "1px solid var(--border)",
    borderLeft: "1px solid var(--border)",
  },
} as const;
