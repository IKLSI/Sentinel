import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import type React from "react";
import { useTranslation } from "react-i18next";
import {
  bannerHintSx,
  bannerIconSx,
  bannerSx,
  bannerTextSx,
  bannerTitleSx,
  IN_PROGRESS_STATUSES,
} from "@/components/routes/App/ProjectDetail/_components/RemediationBanner/constants";
import { useMergeRequestOpenedSnackbar } from "@/components/routes/App/ProjectDetail/_components/RemediationBanner/hooks";
import type { Props } from "@/components/routes/App/ProjectDetail/_components/RemediationBanner/types";

export const RemediationBanner: React.FC<Props> = ({
  title,
  hint,
  icon: Icon,
  labels,
  canStart,
  starting,
  remediation,
  onStart,
  sx,
}) => {
  const { t } = useTranslation();
  const status = remediation?.status;
  const inProgress =
    starting || (status != null && IN_PROGRESS_STATUSES.has(status));
  const mergeRequestUrl =
    status === "Opened" ? (remediation?.mergeRequestUrl ?? null) : null;
  useMergeRequestOpenedSnackbar(status, mergeRequestUrl, labels.opened);

  if (!inProgress && !canStart) return null;

  const startLabel = () => {
    if (status === "Failed") return labels.retry;
    if (mergeRequestUrl) return t("tech_health.remediation.update_mr");
    return labels.start;
  };

  return (
    <Box sx={[bannerSx, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Box sx={bannerIconSx}>
        <Icon sx={{ fontSize: 18 }} />
      </Box>
      <Box sx={bannerTextSx}>
        <Box component="span" sx={bannerTitleSx}>
          {title}
        </Box>
        <Box component="span" sx={bannerHintSx}>
          {hint}
        </Box>
      </Box>
      {mergeRequestUrl && (
        <Button
          size="small"
          color="inherit"
          href={mergeRequestUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t("tech_health.remediation.view_merge_request")}
        </Button>
      )}
      {inProgress ? (
        <Button
          variant="contained"
          size="small"
          disabled
          startIcon={
            <CircularProgress size={13} thickness={5} color="inherit" />
          }
        >
          {labels.inProgress}
        </Button>
      ) : (
        <Button
          variant="contained"
          color="primary"
          size="small"
          startIcon={<Icon />}
          onClick={onStart}
        >
          {startLabel()}
        </Button>
      )}
    </Box>
  );
};
