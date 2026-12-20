import LogoutOutlined from "@mui/icons-material/LogoutOutlined";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import IconButton from "@mui/material/IconButton";
import { useLocation, useNavigate } from "@tanstack/react-router";
import type React from "react";
import { Fragment, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Header } from "@/components/layout/Sidebar/_components/Header";
import { ProfileButton } from "@/components/layout/Sidebar/_components/ProfileButton";
import { SectionHeader } from "@/components/layout/Sidebar/_components/SectionHeader";
import { SectionLink } from "@/components/layout/Sidebar/_components/SectionLink";
import {
  ITEM_SX,
  NAV_GROUPS,
  NAV_SECTIONS,
  navItemStateSx,
} from "@/components/layout/Sidebar/constants";
import type { NavItem } from "@/components/layout/Sidebar/types";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { ROUTES } from "@/constants/routes";
import { useSidebar } from "@/contexts/SidebarContext";
import { useAuth } from "@/hooks/useAuth";
import { useIsAdmin } from "@/hooks/useIsAdmin";

function isItemActive(item: NavItem, pathname: string): boolean {
  if (item.activeFor?.test(pathname)) return true;
  if (item.end) return pathname === item.to;
  return pathname === item.to || pathname.startsWith(`${item.to}/`);
}

export const Sidebar: React.FC = () => {
  const pathname = useLocation({ select: (location) => location.pathname });
  const { isOpen, isMobile, isCollapsed, close, toggleCollapse } = useSidebar();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { t } = useTranslation();

  const collapsed = isCollapsed && !isMobile;

  const isAdmin = useIsAdmin();
  const filteredSections = useMemo(
    () => NAV_SECTIONS.filter((s) => !s.adminOnly || isAdmin),
    [isAdmin],
  );

  useEffect(() => {
    if (isMobile && pathname) close();
  }, [isMobile, pathname, close]);

  useEffect(() => {
    if (isMobile && isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobile, isOpen]);

  const handleLogout = async () => {
    await logout().catch(() => undefined);
    window.location.assign(ROUTES.LOGIN);
  };

  if (isMobile && !isOpen) return null;

  return (
    <>
      {isMobile && (
        <Box
          onClick={close}
          sx={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            zIndex: 199,
            backdropFilter: "blur(2px)",
          }}
        />
      )}

      <Box
        sx={{
          width: collapsed ? "56px" : "220px",
          flexShrink: 0,
          height: isMobile ? "100vh" : "calc(100vh - 40px)",
          background: "var(--s1)",
          border: "1px solid var(--border)",
          borderRadius: isMobile ? 0 : "var(--r-lg)",
          boxShadow: isMobile
            ? "none"
            : "var(--sh-2), inset 0 1px 0 rgba(255,255,255,0.04)",
          display: "flex",
          flexDirection: "column",
          position: "fixed",
          left: isMobile ? 0 : "12px",
          top: isMobile ? 0 : "20px",
          zIndex: isMobile ? 200 : 100,
          overflowY: "auto",
          overflowX: "hidden",
          scrollbarWidth: "none",
          transition:
            "width 0.2s cubic-bezier(0.4,0,0.2,1), box-shadow 0.2s, border-radius 0.2s",
          "&::-webkit-scrollbar": { display: "none" },
        }}
      >
        <Header
          collapsed={collapsed}
          isMobile={isMobile}
          onToggleCollapse={toggleCollapse}
        />

        <Box
          component="nav"
          sx={{
            flex: 1,
            p: "8px",
            display: "flex",
            flexDirection: "column",
            gap: "2px",
          }}
        >
          {collapsed
            ? filteredSections.map((section) => {
                const [item] = section.items;
                const sectionActive = isItemActive(item, pathname);
                const ItemIcon = item.icon;
                return (
                  <AppTooltip
                    key={section.titleKey}
                    title={t(section.titleKey)}
                    placement="right"
                  >
                    <ButtonBase
                      onClick={() => navigate({ to: item.to })}
                      sx={{
                        ...ITEM_SX,
                        ...navItemStateSx(sectionActive),
                        font: "inherit",
                        width: "100%",
                        justifyContent: "center",
                        px: 0,
                      }}
                    >
                      <ItemIcon
                        className="nav-icon"
                        sx={{ fontSize: 18, transition: "color 0.15s" }}
                      />
                    </ButtonBase>
                  </AppTooltip>
                );
              })
            : NAV_GROUPS.map((group) => {
                const groupSections = filteredSections.filter(
                  (s) => (s.group ?? "nav") === group.groupKey,
                );
                if (groupSections.length === 0) return null;
                return (
                  <Fragment key={group.groupKey}>
                    {group.headerKey && (
                      <SectionHeader label={t(group.headerKey)} mt="12px" />
                    )}
                    {groupSections.map((section) => (
                      <SectionLink key={section.titleKey} section={section} />
                    ))}
                  </Fragment>
                );
              })}
        </Box>

        <Box
          sx={{
            flexShrink: 0,
            m: "8px",
            p: collapsed ? "8px 0" : "8px",
            borderRadius: "14px",
            background:
              "linear-gradient(180deg, var(--s1), color-mix(in srgb, var(--accent) 3%, var(--s1)))",
            border: "1px solid var(--border)",
            boxShadow: "0 1px 2px rgba(16, 24, 40, 0.04)",
            display: "flex",
            flexDirection: collapsed ? "column" : "row",
            alignItems: "center",
            justifyContent: collapsed ? "center" : "flex-start",
            gap: collapsed ? "6px" : "8px",
          }}
        >
          <ProfileButton collapsed={collapsed} />

          <Box
            sx={{
              display: "flex",
              flexDirection: collapsed ? "column" : "row",
              alignItems: "center",
              gap: "2px",
              flexShrink: 0,
            }}
          >
            <AppTooltip title={t("sidebar.logout")}>
              <IconButton
                onClick={handleLogout}
                sx={{
                  p: 0,
                  width: 28,
                  height: 28,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "9px",
                  color: "var(--red)",
                  flexShrink: 0,
                  transition: "opacity 0.15s",
                  "&:hover": { background: "transparent", opacity: 0.7 },
                }}
              >
                <LogoutOutlined sx={{ fontSize: 15 }} />
              </IconButton>
            </AppTooltip>
          </Box>
        </Box>
      </Box>
    </>
  );
};
