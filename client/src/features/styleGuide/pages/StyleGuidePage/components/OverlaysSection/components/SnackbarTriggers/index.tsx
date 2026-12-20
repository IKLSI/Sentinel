import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import type React from "react";
import { useT } from "@/contexts/I18nContext";
import { useSnackbar } from "@/contexts/SnackbarContext";
import {
  SAMPLE_PROJECT_NAME,
  SNACKBAR_SAMPLES,
} from "@/features/styleGuide/pages/StyleGuidePage/components/OverlaysSection/constants";

export const SnackbarTriggers: React.FC = () => {
  const t = useT();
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
