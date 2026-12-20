import Box from "@mui/material/Box";
import { Link } from "@tanstack/react-router";
import type React from "react";
import {
  ITEM_SX,
  NAV_BADGE_SX,
  navItemStateSx,
} from "@/components/layout/Sidebar/constants";
import { useNavBadgeCount } from "@/components/layout/Sidebar/hooks";
import type { NavSection } from "@/components/layout/Sidebar/types";
import { TEXT_ELLIPSIS_SX } from "@/constants/display";
import { useT } from "@/contexts/I18nContext";
import { pluralKey } from "@/helpers/plural";

interface Props {
  section: NavSection;
}

export const SectionLink: React.FC<Props> = ({ section }) => {
  const t = useT();
  const [item] = section.items;
  const Icon = item.icon;
  const badgeCount = useNavBadgeCount(item.badge);

  return (
    <Link
      to={item.to}
      activeOptions={{
        exact: item.end ?? false,
      }}
      style={{ textDecoration: "none", display: "block", borderRadius: 10 }}
    >
      {({ isActive }) => (
        <Box sx={{ ...ITEM_SX, ...navItemStateSx(isActive) }}>
          <Icon
            className="nav-icon"
            sx={{ fontSize: 17, flexShrink: 0, transition: "color 0.15s" }}
          />
          <Box
            component="span"
            sx={{
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "0.09em",
              textTransform: "uppercase",
              ...TEXT_ELLIPSIS_SX,
            }}
          >
            {t(item.labelKey)}
          </Box>
          {badgeCount > 0 && (
            <Box
              component="span"
              sx={{ ...NAV_BADGE_SX, ml: "auto" }}
              aria-label={t(
                pluralKey("sidebar.badge.urgent_tickets", badgeCount),
                {
                  count: badgeCount,
                },
              )}
            >
              {badgeCount}
            </Box>
          )}
        </Box>
      )}
    </Link>
  );
};
