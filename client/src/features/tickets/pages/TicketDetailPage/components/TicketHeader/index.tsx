import type React from "react";
import { Link } from "@tanstack/react-router";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import EditOutlined from "@mui/icons-material/EditOutlined";
import FolderOutlined from "@mui/icons-material/FolderOutlined";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { useT } from "@/contexts/I18nContext";
import type { Ticket } from "@/domains/tickets/types";
import {
  typeIconOf,
  typeTileSx,
  typeTooltipKeyOf,
} from "@/features/tickets/pages/TicketsPage/helpers";

const DISPLAY_FONT =
  '"Bricolage Grotesque Variable", var(--font-ui), sans-serif';

const ROOT_SX = {
  display: "flex",
  alignItems: "center",
  gap: "16px",
} as const;

const TITLE_SX = {
  m: 0,
  fontFamily: DISPLAY_FONT,
  fontSize: { xs: "18px", md: "22px" },
  fontWeight: 650,
  lineHeight: 1.2,
  letterSpacing: "-0.02em",
  color: "var(--text)",
} as const;

const META_SX = {
  display: "flex",
  alignItems: "center",
  gap: "9px",
  mt: "6px",
  fontSize: "12px",
  color: "var(--muted2)",
  minWidth: 0,
} as const;

const REFERENCE_SX = {
  fontFamily: "var(--font-mono)",
  fontSize: "11.5px",
  fontWeight: 600,
  color: "var(--text-secondary)",
} as const;

const PROJECT_LINK_SX = {
  "& .ticket-project-link": {
    display: "inline-flex",
    alignItems: "center",
    gap: "5px",
    color: "inherit",
    textDecoration: "none",
    "& svg": { fontSize: 14, color: "var(--muted)" },
    "&:hover": { color: "var(--accent)" },
    "&:hover svg": { color: "var(--accent)" },
  },
} as const;

interface Props {
  ticket: Ticket;
  onEdit: () => void;
}

export const TicketHeader: React.FC<Props> = ({ ticket, onEdit }) => {
  const t = useT();

  return (
    <Box sx={ROOT_SX}>
      <AppTooltip title={t(typeTooltipKeyOf(ticket.type))}>
        <Box sx={typeTileSx(ticket.type, 44)}>{typeIconOf(ticket.type)}</Box>
      </AppTooltip>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box component="h1" sx={TITLE_SX}>
          {ticket.title}
        </Box>
        <Box sx={{ ...META_SX, ...PROJECT_LINK_SX }}>
          <Box component="span" sx={REFERENCE_SX}>
            {ticket.reference}
          </Box>
          {ticket.projectId && ticket.projectName && (
            <>
              <Box component="span" sx={{ color: "var(--border2)" }}>
                ·
              </Box>
              <Link
                to="/projects/$id"
                params={{ id: ticket.projectId }}
                className="ticket-project-link"
              >
                <FolderOutlined />
                {ticket.projectName}
              </Link>
            </>
          )}
        </Box>
      </Box>
      <Button
        variant="outlined"
        color="inherit"
        size="small"
        startIcon={<EditOutlined sx={{ fontSize: 14 }} />}
        onClick={onEdit}
        sx={{ flexShrink: 0, alignSelf: "flex-start" }}
      >
        {t("common.edit")}
      </Button>
    </Box>
  );
};
