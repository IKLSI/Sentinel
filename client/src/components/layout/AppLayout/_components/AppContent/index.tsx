import MenuOutlined from "@mui/icons-material/MenuOutlined";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import { Outlet, useLocation } from "@tanstack/react-router";
import type React from "react";
import { useTranslation } from "react-i18next";
import {
  PROGRESS_BAR_SX,
  SIDEBAR_GAP,
} from "@/components/layout/AppLayout/_components/AppContent/constants";
import { PageTransition } from "@/components/layout/PageTransition";
import { useSidebar } from "@/contexts/SidebarContext";

export const AppContent: React.FC = () => {
  const { isCollapsed, isMobile, isOpen, toggle } = useSidebar();
  const { t } = useTranslation();
  const pathname = useLocation({ select: (location) => location.pathname });
  const collapsed = isCollapsed && !isMobile;
  const ml = isMobile ? 0 : (collapsed ? 56 : 220) + SIDEBAR_GAP * 2;

  return (
    <Box
      sx={{
        flex: 1,
        overflowY: "auto",
        height: "100vh",
        bgcolor: "background.default",
        ml: `${ml}px`,
        pt: isMobile ? "56px" : 0,
        transition: "margin-left 0.2s cubic-bezier(0.4,0,0.2,1)",
      }}
    >
      {isMobile && !isOpen && (
        <IconButton
          aria-label={t("sidebar.open_menu")}
          aria-expanded={isOpen}
          onClick={toggle}
          sx={{
            position: "fixed",
            top: "10px",
            left: "10px",
            zIndex: 150,
            background: "var(--s1)",
            border: "1px solid var(--border)",
            boxShadow: "var(--sh-2)",
            "&:hover": { background: "var(--s3)" },
          }}
        >
          <MenuOutlined />
        </IconButton>
      )}
      <Box key={pathname} sx={PROGRESS_BAR_SX} aria-hidden="true" />
      <PageTransition>
        <Outlet />
      </PageTransition>
    </Box>
  );
};
