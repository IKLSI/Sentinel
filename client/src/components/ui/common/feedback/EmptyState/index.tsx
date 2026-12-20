import Box from "@mui/material/Box";
import type React from "react";
import { Illustration } from "@/components/ui/common/feedback/EmptyState/_components/Illustration";
import { SIZES } from "@/components/ui/common/feedback/EmptyState/constants";
import type { EmptyStateProps } from "@/components/ui/common/feedback/types";
import { EASE_OUT_EXPO, fadeInUp, REDUCED_MOTION } from "@/styles/keyframes";

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  tone = "neutral",
  title,
  subtitle,
  size = "regular",
  action,
  sx,
}) => {
  const dimensions = SIZES[size];

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        p: dimensions.padding,
        textAlign: "center",
        animation: `${fadeInUp} 0.4s ${EASE_OUT_EXPO}`,
        [REDUCED_MOTION]: { animation: "none" },
        ...sx,
      }}
    >
      <Box sx={{ mb: dimensions.illustrationGap }}>
        <Illustration icon={icon} tone={tone} width={dimensions.illustration} />
      </Box>
      <Box
        sx={{
          fontSize: dimensions.titleSize,
          fontWeight: 600,
          lineHeight: 1.35,
          letterSpacing: "-0.01em",
          color: "var(--text)",
          textWrap: "balance",
        }}
      >
        {title}
      </Box>
      {subtitle && (
        <Box
          sx={{
            mt: "4px",
            maxWidth: "320px",
            fontSize: dimensions.subtitleSize,
            lineHeight: 1.5,
            color: "var(--muted2)",
            textWrap: "balance",
          }}
        >
          {subtitle}
        </Box>
      )}
      {action && <Box sx={{ mt: "16px" }}>{action}</Box>}
    </Box>
  );
};
