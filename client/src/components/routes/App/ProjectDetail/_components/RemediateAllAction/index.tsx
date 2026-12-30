import AutoFixHighOutlined from "@mui/icons-material/AutoFixHighOutlined";
import WarningAmberRounded from "@mui/icons-material/WarningAmberRounded";
import Box from "@mui/material/Box";
import type React from "react";
import { useTranslation } from "react-i18next";
import {
  bannerSeparatorSx,
  majorWarningSx,
} from "@/components/routes/App/ProjectDetail/_components/RemediateAllAction/constants";
import type { Props } from "@/components/routes/App/ProjectDetail/_components/RemediateAllAction/types";
import { RemediationBanner } from "@/components/routes/App/ProjectDetail/_components/RemediationBanner";
import { useSnackbar } from "@/contexts/SnackbarContext";
import { useStartRemediationMutation } from "@/domains/projects/mutations";
import { pluralKey } from "@/helpers/plural";
import { useApiErrorSnackbar } from "@/hooks/useApiErrorSnackbar";

export const RemediateAllAction: React.FC<Props> = ({
  projectId,
  remediationAvailable,
  remediableVulnerabilities: count,
  includesMajorUpgrade,
  remediation,
}) => {
  const { t } = useTranslation();
  const { popSnackbar } = useSnackbar();
  const startMutation = useStartRemediationMutation();
  const onStartError = useApiErrorSnackbar("tech_health.remediation.error");

  const handleStart = () =>
    startMutation.mutate(
      { id: projectId },
      {
        onSuccess: () =>
          popSnackbar(t("tech_health.remediation.started"), "success"),
        onError: onStartError,
      },
    );

  return (
    <RemediationBanner
      title={t(pluralKey("tech_health.remediation.banner_title", count), {
        count,
      })}
      hint={
        <>
          {t("tech_health.remediation.fix_all_hint", { count })}
          {includesMajorUpgrade && (
            <Box component="span" sx={majorWarningSx}>
              <WarningAmberRounded
                sx={{ fontSize: 14, color: "var(--orange)" }}
              />
              {t("tech_health.remediation.major_warning")}
            </Box>
          )}
        </>
      }
      icon={AutoFixHighOutlined}
      labels={{
        start: t(pluralKey("tech_health.remediation.fix_all", count), {
          count,
        }),
        retry: t("tech_health.remediation.retry"),
        inProgress: t("tech_health.remediation.in_progress"),
        opened: t("tech_health.remediation.opened"),
      }}
      canStart={remediationAvailable && count > 0}
      starting={startMutation.isPending}
      remediation={remediation}
      onStart={handleStart}
      sx={bannerSeparatorSx}
    />
  );
};
