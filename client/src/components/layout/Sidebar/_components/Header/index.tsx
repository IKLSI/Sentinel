import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import IconButton from "@mui/material/IconButton";
import SvgIcon from "@mui/material/SvgIcon";
import type React from "react";
import { useTranslation } from "react-i18next";
import { SentinelLogo } from "@/components/layout/SentinelLogo";
import { SentinelWordmark } from "@/components/layout/SentinelWordmark";
import type { Props } from "@/components/layout/Sidebar/_components/Header/types";
import { AppTooltip } from "@/components/ui/common/AppTooltip";

export const Header: React.FC<Props> = ({
  collapsed,
  isMobile,
  onToggleCollapse,
}) => {
  const { t } = useTranslation();

  if (collapsed && !isMobile) {
    return (
      <AppTooltip title={t("sidebar.expand")}>
        <ButtonBase
          onClick={onToggleCollapse}
          sx={{
            font: "inherit",
            textAlign: "inherit",
            height: "56px",
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
            transition: "background 0.12s",
            "&:hover": { background: "var(--s3)" },
          }}
        >
          <SentinelLogo />
        </ButtonBase>
      </AppTooltip>
    );
  }

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        px: "14px",
        height: "56px",
        flexShrink: 0,
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          minWidth: 0,
          overflow: "hidden",
        }}
      >
        <Box sx={{ color: "var(--text)" }}>
          <SentinelWordmark height={20} />
        </Box>
      </Box>

      {!isMobile && (
        <AppTooltip title={t("sidebar.collapse")}>
          <IconButton
            onClick={onToggleCollapse}
            sx={{
              p: 0,
              width: 28,
              height: 28,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "var(--r-sm)",
              color: "var(--muted)",
              flexShrink: 0,
              ml: "4px",
              transition: "color 0.12s, background 0.12s",
              "&:hover": {
                color: "var(--text)",
                background: "var(--s3)",
              },
            }}
          >
            <SvgIcon
              viewBox="0 0 24 24"
              sx={{
                fontSize: 17,
                fill: "none",
                stroke: "currentColor",
                strokeWidth: 1.7,
                strokeLinecap: "round",
                strokeLinejoin: "round",
              }}
            >
              <rect x="3" y="4" width="18" height="16" rx="3" />
              <path d="M9 4v16" />
            </SvgIcon>
          </IconButton>
        </AppTooltip>
      )}
    </Box>
  );
};
