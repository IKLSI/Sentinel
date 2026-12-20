import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import type React from "react";
import { countSx } from "@/components/ui/common/TabBar/constants";
import type { TabBarProps } from "@/components/ui/common/types";

export const TabBar: React.FC<TabBarProps> = ({ tabs, active, onChange }) => (
  <Box
    sx={{
      display: "flex",
      alignItems: "flex-end",
      borderBottom: "1px solid var(--border)",
      flexShrink: 0,
    }}
  >
    {tabs.map((tab, i) => {
      const isActive = active === i;
      return (
        <ButtonBase
          key={tab.label}
          onClick={() => onChange(i)}
          sx={{
            font: "inherit",
            textAlign: "inherit",
            display: "flex",
            alignItems: "center",
            gap: "6px",
            px: "14px",
            pb: "11px",
            pt: "2px",
            typography: "label",
            whiteSpace: "nowrap",
            color: isActive ? "var(--accent)" : "var(--muted2)",
            position: "relative",
            transition: "color 0.15s",
            "&:hover": !isActive ? { color: "var(--text-secondary)" } : {},
            "&::after": {
              content: '""',
              position: "absolute",
              bottom: -1,
              left: 0,
              right: 0,
              height: "2px",
              borderRadius: "2px 2px 0 0",
              background: isActive ? "var(--accent)" : "transparent",
              transition: "background 0.15s",
            },
          }}
        >
          <Box
            sx={{
              display: "flex",
              color: isActive ? "var(--accent)" : "var(--muted)",
              transition: "color 0.12s",
            }}
          >
            {tab.icon}
          </Box>
          {tab.label}
          {tab.count !== undefined && (
            <Box component="span" sx={countSx(isActive, tab.countTone)}>
              {tab.count}
            </Box>
          )}
        </ButtonBase>
      );
    })}
  </Box>
);
