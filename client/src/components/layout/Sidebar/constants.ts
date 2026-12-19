import AccountTreeOutlined from "@mui/icons-material/AccountTreeOutlined";
import BusinessOutlined from "@mui/icons-material/BusinessOutlined";
import ConfirmationNumberOutlined from "@mui/icons-material/ConfirmationNumberOutlined";
import DashboardOutlined from "@mui/icons-material/DashboardOutlined";
import PersonOutlined from "@mui/icons-material/PersonOutlined";
import SettingsOutlined from "@mui/icons-material/SettingsOutlined";
import { ROUTES } from "@/constants/routes";
import type { NavGroup, NavSection } from "@/components/layout/Sidebar/types";

export const NAV_SECTIONS: NavSection[] = [
  {
    titleKey: "sidebar.section.dashboard",
    items: [
      {
        to: ROUTES.DASHBOARD,
        icon: DashboardOutlined,
        labelKey: "sidebar.item.dashboard",
        end: true,
      },
    ],
  },
  {
    titleKey: "sidebar.section.projects",
    items: [
      {
        to: ROUTES.PROJECTS,
        icon: AccountTreeOutlined,
        labelKey: "sidebar.item.projects",
      },
    ],
  },
  {
    titleKey: "sidebar.section.tickets",
    items: [
      {
        to: ROUTES.TICKETS,
        icon: ConfirmationNumberOutlined,
        labelKey: "sidebar.section.tickets",
        activeFor: /^\/tickets(\/.+)?$/,
        badge: "urgentTickets",
      },
    ],
  },
  {
    titleKey: "sidebar.item.organisation",
    adminOnly: true,
    group: "admin",
    items: [
      {
        to: ROUTES.ORGANISATION,
        icon: BusinessOutlined,
        labelKey: "sidebar.item.organisation",
      },
    ],
  },
  {
    titleKey: "sidebar.section.users",
    adminOnly: true,
    group: "admin",
    items: [
      {
        to: ROUTES.USERS,
        icon: PersonOutlined,
        labelKey: "sidebar.item.users",
      },
    ],
  },
  {
    titleKey: "sidebar.item.settings",
    adminOnly: true,
    group: "admin",
    items: [
      {
        to: ROUTES.SETTINGS,
        icon: SettingsOutlined,
        labelKey: "sidebar.item.settings",
      },
    ],
  },
];

export const NAV_GROUPS: NavGroup[] = [
  { groupKey: "nav" },
  { groupKey: "admin", headerKey: "sidebar.section.administration" },
];

export const ITEM_SX = {
  height: "38px",
  display: "flex",
  alignItems: "center",
  gap: "12px",
  px: "10px",
  borderRadius: "10px",
  cursor: "pointer",
  transition: "background 0.15s, color 0.15s, box-shadow 0.15s",
  userSelect: "none",
} as const;

export const navItemStateSx = (active: boolean) =>
  active
    ? ({
        color: "#fff",
        background: "var(--accent)",
        boxShadow:
          "0 8px 18px -8px color-mix(in srgb, var(--accent) 70%, transparent)",
      } as const)
    : ({
        color: "color-mix(in srgb, var(--muted2) 75%, var(--muted))",
        background: "transparent",
        "& .nav-icon": { color: "var(--muted)" },
        "&:hover": {
          background: "color-mix(in srgb, var(--accent) 7%, var(--s1))",
          color: "var(--accent)",
          "& .nav-icon": { color: "var(--accent)" },
        },
      } as const);

export const NAV_BADGE_SX = {
  minWidth: 20,
  height: 20,
  px: "6px",
  borderRadius: "999px",
  background: "var(--red)",
  color: "var(--s1)",
  fontSize: "11px",
  fontWeight: 700,
  display: "grid",
  placeItems: "center",
  fontVariantNumeric: "tabular-nums",
  boxShadow: "0 0 0 2px var(--s1)",
} as const;
