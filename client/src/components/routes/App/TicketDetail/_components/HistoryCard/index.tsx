import Box from "@mui/material/Box";
import type React from "react";
import { useTranslation } from "react-i18next";
import type { Props } from "@/components/routes/App/TicketDetail/_components/HistoryCard/types";
import { DETAIL_PALETTE } from "@/components/routes/App/TicketDetail/constants";
import {
  formatHistoryDate,
  historyPresentation,
} from "@/components/routes/App/TicketDetail/helpers";
import { useLanguage } from "@/hooks/useLanguage";

export const HistoryCard: React.FC<Props> = ({ ticket }) => {
  const { t } = useTranslation();
  const { culture } = useLanguage();
  return (
    <Box
      sx={{
        border: `1px solid ${DETAIL_PALETTE.panelBorder}`,
        borderRadius: "var(--r-xl)",
        background: DETAIL_PALETTE.panelBg,
        boxShadow: DETAIL_PALETTE.panelShadow,
        p: "8px 6px 4px",
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Box
        sx={{
          px: "10px",
          pt: "4px",
          pb: "6px",
          typography: "label",
          color: DETAIL_PALETTE.muted,
        }}
      >
        {t("tickets.detail.section_history")}
      </Box>
      <Box
        sx={{ position: "relative", px: "10px", pb: "6px", overflowY: "auto" }}
      >
        {ticket.history.length > 0 && (
          <Box
            sx={{
              position: "absolute",
              left: "13px",
              top: "14px",
              bottom: "14px",
              width: "2px",
              background: DETAIL_PALETTE.historyTimeline,
            }}
          />
        )}

        {[...ticket.history]
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          )
          .map((h) => {
            const event = historyPresentation(h, t);
            return (
              <Box
                key={h.id}
                sx={{
                  display: "flex",
                  gap: "8px",
                  mb: "8px",
                  position: "relative",
                }}
              >
                <Box
                  sx={{
                    width: "8px",
                    height: "8px",
                    mt: "8px",
                    borderRadius: "50%",
                    background: event.tone.dot,
                    border: `2px solid ${DETAIL_PALETTE.historyDotBorder}`,
                    boxShadow: `0 0 0 2px ${event.tone.ring}`,
                    zIndex: 1,
                    flexShrink: 0,
                  }}
                />
                <Box sx={{ flex: 1, minWidth: 0, pt: "2px" }}>
                  <Box
                    sx={{
                      fontSize: "11px",
                      color: DETAIL_PALETTE.historyMsg,
                      lineHeight: 1.35,
                    }}
                  >
                    {event.message}
                  </Box>
                  <Box
                    sx={{
                      fontVariantNumeric: "tabular-nums",
                      fontSize: "10px",
                      color: DETAIL_PALETTE.historySub,
                      mt: "4px",
                    }}
                  >
                    {formatHistoryDate(h.createdAt, culture)} ·{" "}
                    {h.userName || t("tickets.history.system")}
                  </Box>
                </Box>
              </Box>
            );
          })}

        {ticket.history.length === 0 && (
          <Box
            sx={{ color: DETAIL_PALETTE.muted, fontSize: "13px", py: "4px" }}
          >
            {t("tickets.detail.no_history")}
          </Box>
        )}
      </Box>
    </Box>
  );
};
