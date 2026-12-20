import EditOutlined from "@mui/icons-material/EditOutlined";
import FolderOutlined from "@mui/icons-material/FolderOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { Link } from "@tanstack/react-router";
import type React from "react";
import { useTranslation } from "react-i18next";
import { typeTileSx } from "@/components/features/Tickets/constants";
import { typeIconOf } from "@/components/features/Tickets/helpers";
import {
  META_SX,
  PROJECT_LINK_SX,
  REFERENCE_SX,
  ROOT_SX,
  TITLE_SX,
} from "@/components/routes/App/TicketDetail/_components/TicketHeader/constants";
import type { Props } from "@/components/routes/App/TicketDetail/_components/TicketHeader/types";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { TYPE_LABEL_KEYS } from "@/constants/tickets";

export const TicketHeader: React.FC<Props> = ({ ticket, onEdit }) => {
  const { t } = useTranslation();

  return (
    <Box sx={ROOT_SX}>
      <AppTooltip title={t(TYPE_LABEL_KEYS[ticket.type])}>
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
