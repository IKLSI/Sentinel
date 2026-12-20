import Box from "@mui/material/Box";
import type React from "react";
import {
  DOT_GRID_SX,
  FIRST_ITEM_DELAY,
  ICON_SX,
  ITEM_DELAY_STEP,
  ITEM_SX,
  LOGO_SX,
  PANEL_SX,
} from "@/components/features/Auth/AuthShowcase/constants";
import type { AuthShowcaseProps } from "@/components/features/Auth/AuthShowcase/types";
import { riseInSx } from "@/components/features/Auth/styles";
import { SentinelWordmark } from "@/components/layout/SentinelWordmark";

export const AuthShowcase: React.FC<AuthShowcaseProps> = ({
  headline,
  headlineLead,
  headlineAccent,
  subtitle,
  items,
  decor,
  showLogo = false,
}) => (
  <Box sx={PANEL_SX}>
    <Box sx={DOT_GRID_SX} aria-hidden />
    {decor}
    {showLogo && (
      <Box sx={LOGO_SX}>
        <SentinelWordmark height={14} />
      </Box>
    )}

    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: "36px",
        position: "relative",
        zIndex: 1,
        ...riseInSx(0.38, 0.7),
      }}
    >
      <Box>
        <Box
          component="h1"
          sx={{
            m: "0 0 16px",
            fontFamily: "var(--font-display)",
            fontSize: { md: 34, lg: 38 },
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: "-0.04em",
            textShadow: "0 1px 10px rgba(10, 10, 20, 0.5)",
          }}
        >
          {headline}
          <br />
          <Box component="span" sx={{ whiteSpace: "nowrap" }}>
            {headlineLead && `${headlineLead} `}
            <Box
              component="span"
              sx={{
                color:
                  "color-mix(in srgb, var(--auth-indigo-300) 72%, transparent)",
              }}
            >
              {headlineAccent}
            </Box>
          </Box>
        </Box>
        <Box
          component="p"
          sx={{
            m: 0,
            maxWidth: 340,
            fontSize: "13.5px",
            lineHeight: 1.65,
            color: "rgba(255, 255, 255, 0.78)",
            textShadow: "0 1px 8px rgba(10, 10, 20, 0.55)",
          }}
        >
          {subtitle}
        </Box>
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: "7px" }}>
        {items.map((item, index) => (
          <Box
            key={item.title}
            sx={{
              ...ITEM_SX,
              ...riseInSx(FIRST_ITEM_DELAY + index * ITEM_DELAY_STEP, 0.55, 6),
            }}
          >
            <Box sx={{ ...ICON_SX, ...item.iconStyle }}>{item.icon}</Box>
            <Box>
              <Box
                sx={{
                  mb: "2px",
                  fontSize: "13px",
                  fontWeight: 600,
                  letterSpacing: "-0.01em",
                  color: "rgba(255, 255, 255, 0.9)",
                }}
              >
                {item.title}
              </Box>
              <Box
                sx={{
                  fontSize: "11.5px",
                  lineHeight: 1.5,
                  color: "rgba(255, 255, 255, 0.8)",
                }}
              >
                {item.description}
              </Box>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  </Box>
);
