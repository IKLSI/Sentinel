import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import type React from "react";
import { useTranslation } from "react-i18next";
import {
  SAMPLE_PROJECT_NAME,
  SNACKBAR_SAMPLES,
} from "@/components/routes/Dev/StyleGuide/_components/OverlaysSection/constants";
import { useSnackbar } from "@/contexts/SnackbarContext";

export const SnackbarTriggers: React.FC = () => {
  const { t } = useTranslation();
  const { popSnackbar } = useSnackbar();

  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
      {SNACKBAR_SAMPLES.map(({ severity, labelKey, messageKey }) => (
        <Button
          key={severity}
          variant="outlined"
          size="small"
          onClick={() =>
            popSnackbar(t(messageKey, { name: SAMPLE_PROJECT_NAME }), severity)
          }
        >
          {t(labelKey)}
        </Button>
      ))}
    </Box>
  );
};
