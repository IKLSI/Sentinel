import ErrorOutlineOutlined from "@mui/icons-material/ErrorOutlineOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import type React from "react";
import { useTranslation } from "react-i18next";
import { EmptyState } from "@/components/ui/common/feedback/EmptyState";
import type { LoadErrorStateProps } from "@/components/ui/common/feedback/types";

export const LoadErrorState: React.FC<LoadErrorStateProps> = ({
  onRetry,
  retrying,
}) => {
  const { t } = useTranslation();

  return (
    <Box
      sx={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <EmptyState
        icon={ErrorOutlineOutlined}
        tone="danger"
        title={t("common.load_error_title")}
        subtitle={t("common.load_error_subtitle")}
        action={
          <Button
            variant="contained"
            size="small"
            onClick={onRetry}
            disabled={retrying}
          >
            {t("common.retry")}
          </Button>
        }
      />
    </Box>
  );
};
