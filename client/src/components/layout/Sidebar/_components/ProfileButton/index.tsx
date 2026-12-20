import PersonOutlined from "@mui/icons-material/PersonOutlined";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import { useNavigate } from "@tanstack/react-router";
import type React from "react";
import { useTranslation } from "react-i18next";
import type { Props } from "@/components/layout/Sidebar/_components/ProfileButton/types";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { TEXT_ELLIPSIS_SX } from "@/constants/display";
import { ROLE_LABEL_KEYS } from "@/constants/roles";
import { ROUTES } from "@/constants/routes";
import type { UserRole } from "@/enums";
import { useAuth } from "@/hooks/useAuth";

export const ProfileButton: React.FC<Props> = ({ collapsed }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const roleKey = user?.role
    ? ROLE_LABEL_KEYS[user.role as UserRole]
    : undefined;
  const initials =
    `${user?.firstName?.[0] ?? ""}${user?.lastName?.[0] ?? ""}`.toUpperCase();

  return (
    <AppTooltip
      title={collapsed ? `${user?.firstName} ${user?.lastName?.[0]}.` : ""}
    >
      <ButtonBase
        onClick={() => navigate({ to: ROUTES.PROFILE })}
        sx={{
          font: "inherit",
          textAlign: "inherit",
          flex: collapsed ? "none" : 1,
          minWidth: 0,
          display: "flex",
          justifyContent: "flex-start",
          alignItems: "center",
          gap: "9px",
          overflow: "hidden",
          borderRadius: "10px",
          "&:hover": {
            "& .profile-name": { color: "var(--accent)" },
          },
        }}
      >
        <Box
          sx={{
            width: collapsed ? 30 : 34,
            height: collapsed ? 30 : 34,
            borderRadius: "50%",
            background: "var(--accent)",
            display: "grid",
            placeItems: "center",
            color: "#fff",
            fontSize: collapsed ? "11px" : "12px",
            fontWeight: 700,
            letterSpacing: "0.02em",
            flexShrink: 0,
          }}
        >
          {initials || <PersonOutlined sx={{ fontSize: 16 }} />}
        </Box>
        {!collapsed && (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              minWidth: 0,
            }}
          >
            <Box
              className="profile-name"
              sx={{
                fontSize: "12.5px",
                fontWeight: 600,
                color: "var(--text)",
                letterSpacing: "-0.01em",
                lineHeight: 1.25,
                ...TEXT_ELLIPSIS_SX,
                transition: "color 0.12s",
              }}
            >
              {user?.firstName} {user?.lastName?.[0]}.
            </Box>
            <Box
              sx={{
                mt: "3px",
                fontSize: "9.5px",
                fontWeight: 700,
                letterSpacing: "0.09em",
                textTransform: "uppercase",
                color: "var(--muted)",
                lineHeight: 1.2,
                ...TEXT_ELLIPSIS_SX,
                transition: "color 0.12s",
              }}
            >
              {roleKey ? t(roleKey) : t("sidebar.profile")}
            </Box>
          </Box>
        )}
      </ButtonBase>
    </AppTooltip>
  );
};
