import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import type React from "react";
import {
  countSx,
  tabIconSx,
  tabListSx,
  tabSx,
} from "@/components/ui/common/TabBar/constants";
import type { TabBarProps } from "@/components/ui/common/types";

export const TabBar: React.FC<TabBarProps> = ({ tabs, active, onChange }) => (
  <Box role="tablist" sx={tabListSx}>
    {tabs.map((tab, index) => {
      const isActive = active === index;
      return (
        <ButtonBase
          key={tab.label}
          role="tab"
          aria-selected={isActive}
          onClick={() => onChange(index)}
          sx={tabSx(isActive)}
        >
          <Box component="span" sx={tabIconSx(isActive)}>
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
