import VisibilityOffOutlined from "@mui/icons-material/VisibilityOffOutlined";
import VisibilityOutlined from "@mui/icons-material/VisibilityOutlined";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import { memo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useFindingActions } from "@/components/features/Projects/findingActions";
import { suppressedIconSx } from "@/components/features/Projects/VulnerabilitiesTab/_components/SuppressionCell/constants";
import type { Props } from "@/components/features/Projects/VulnerabilitiesTab/_components/SuppressionCell/types";
import { SuppressionModal } from "@/components/features/Projects/VulnerabilitiesTab/_components/SuppressionModal";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { NO_VALUE } from "@/constants/display";
import { formatDate } from "@/formatters/date";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { useLanguage } from "@/hooks/useLanguage";

export const SuppressionCell = memo<Props>(
  ({ findingKey, vulnerabilityLabel, suppression }) => {
    const { t } = useTranslation();
    const { culture } = useLanguage();
    const isAdmin = useIsAdmin();
    const [modalOpen, setModalOpen] = useState(false);
    const { removeSuppression, removingSuppressionId } = useFindingActions();

    if (suppression) {
      const details = [
        t("tech_health.suppression.badge"),
        t(`tech_health.suppression.reason.${suppression.reason}`),
        suppression.expiresAt
          ? t("tech_health.suppression.until", {
              date: formatDate(suppression.expiresAt, culture),
            })
          : null,
      ].filter(Boolean);

      if (!isAdmin) {
        return (
          <AppTooltip
            title={
              <Box
                sx={{ display: "flex", flexDirection: "column", gap: "3px" }}
              >
                {details.map((line) => (
                  <span key={String(line)}>{line}</span>
                ))}
              </Box>
            }
          >
            <Box
              component="span"
              aria-label={t("tech_health.suppression.badge")}
              sx={{ display: "inline-flex" }}
            >
              <VisibilityOutlined sx={suppressedIconSx} />
            </Box>
          </AppTooltip>
        );
      }

      return (
        <AppTooltip title={t("tech_health.suppression.reactivate")}>
          <IconButton
            size="small"
            aria-label={t("tech_health.suppression.reactivate")}
            disabled={removingSuppressionId === suppression.id}
            onClick={() => removeSuppression(suppression.id)}
          >
            <VisibilityOutlined sx={suppressedIconSx} />
          </IconButton>
        </AppTooltip>
      );
    }

    if (!isAdmin) return <>{NO_VALUE}</>;

    return (
      <>
        <AppTooltip title={t("tech_health.suppression.ignore")}>
          <IconButton
            size="small"
            aria-label={t("tech_health.suppression.ignore")}
            onClick={() => setModalOpen(true)}
          >
            <VisibilityOffOutlined sx={{ fontSize: 15 }} />
          </IconButton>
        </AppTooltip>
        {modalOpen && (
          <SuppressionModal
            open
            findingKey={findingKey}
            vulnerabilityLabel={vulnerabilityLabel}
            onClose={() => setModalOpen(false)}
          />
        )}
      </>
    );
  },
);
SuppressionCell.displayName = "SuppressionCell";
