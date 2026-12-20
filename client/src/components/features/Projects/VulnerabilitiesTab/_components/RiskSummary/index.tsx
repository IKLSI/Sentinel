import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import type React from "react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { RISK_CONFIG } from "@/components/features/Projects/constants";
import { RiskBars } from "@/components/features/Projects/VulnerabilitiesTab/_components/RiskBars";
import {
  cellCountSx,
  cellLabelSx,
  cellSx,
  cellsSx,
  PERCENT,
  shareFillStyle,
  shareTrackSx,
  summarySx,
} from "@/components/features/Projects/VulnerabilitiesTab/_components/RiskSummary/constants";
import { countByPriority } from "@/components/features/Projects/VulnerabilitiesTab/_components/RiskSummary/helpers";
import type { Props } from "@/components/features/Projects/VulnerabilitiesTab/_components/RiskSummary/types";
import { RiskPriority } from "@/enums";

export const RiskSummary: React.FC<Props> = ({
  vulns,
  activePriority,
  onSelect,
  remediation,
}) => {
  const { t } = useTranslation();
  const counts = useMemo(() => countByPriority(vulns), [vulns]);

  return (
    <Box sx={summarySx}>
      {remediation}
      <Box sx={cellsSx}>
        {Object.values(RiskPriority).map((priority) => {
          const { labelKey, color, weight } = RISK_CONFIG[priority];
          const count = counts.get(priority) ?? 0;
          const active = activePriority === priority;
          return (
            <ButtonBase
              key={priority}
              aria-pressed={active}
              disabled={count === 0 && !active}
              onClick={() => onSelect(priority)}
              sx={cellSx(active, color)}
            >
              <Box component="span" sx={cellLabelSx}>
                <RiskBars weight={weight} color={color} />
                {t(labelKey)}
              </Box>
              <Box
                component="span"
                sx={cellCountSx(count > 0 ? color : "var(--muted)")}
              >
                {count}
              </Box>
              <Box component="span" sx={shareTrackSx}>
                <span
                  style={shareFillStyle(
                    vulns.length > 0 ? (count / vulns.length) * PERCENT : 0,
                    color,
                  )}
                />
              </Box>
            </ButtonBase>
          );
        })}
      </Box>
    </Box>
  );
};
