import Box from "@mui/material/Box";
import type React from "react";
import {
  DEFAULT_HEIGHT,
  DEFAULT_WIDTH,
  FLAGS,
} from "@/components/routes/App/Profile/_components/LanguageFlag/constants";
import type { LanguageFlagProps } from "@/components/routes/App/Profile/_components/LanguageFlag/types";

export const LanguageFlag: React.FC<LanguageFlagProps> = ({
  language,
  width = DEFAULT_WIDTH,
  height = DEFAULT_HEIGHT,
}) => (
  <Box
    sx={{
      width,
      height,
      flexShrink: 0,
      display: "block",
      borderRadius: "2px",
      overflow: "hidden",
      border: "1px solid rgba(0,0,0,0.15)",
      boxShadow: "0 1px 2px rgba(0,0,0,0.3)",
      lineHeight: 0,
    }}
  >
    {FLAGS[language]}
  </Box>
);
