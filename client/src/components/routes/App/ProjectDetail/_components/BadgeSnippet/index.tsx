import CheckCircleOutlineOutlined from "@mui/icons-material/CheckCircleOutlineOutlined";
import ContentCopyOutlined from "@mui/icons-material/ContentCopyOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import type React from "react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { COPIED_FEEDBACK_MS } from "@/components/routes/App/ProjectDetail/_components/BadgeSnippet/constants";
import type { Props } from "@/components/routes/App/ProjectDetail/_components/BadgeSnippet/types";
import { buildBadgeMarkdown } from "@/domains/publicScan/helpers";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";

export const BadgeSnippet: React.FC<Props> = ({ badgePath, linkPath }) => {
  const { t } = useTranslation();
  const { copy, copied } = useCopyToClipboard({
    resetMs: COPIED_FEEDBACK_MS,
  });
  const [previewVersion] = useState(() => Date.now());

  const markdown = buildBadgeMarkdown(
    window.location.origin,
    badgePath,
    linkPath,
  );

  const copyMarkdown = () => copy(markdown);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: "14px" }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          py: "28px",
          background: "var(--s2)",
          border: "1px solid var(--border)",
          borderRadius: "var(--r)",
        }}
      >
        <Box
          component="img"
          src={`${badgePath}?v=${previewVersion}`}
          alt="Sentinel"
          sx={{ height: 28 }}
        />
      </Box>
      <Button
        variant="contained"
        onClick={copyMarkdown}
        fullWidth
        startIcon={
          copied ? (
            <CheckCircleOutlineOutlined sx={{ fontSize: "16px !important" }} />
          ) : (
            <ContentCopyOutlined sx={{ fontSize: "16px !important" }} />
          )
        }
      >
        {t(copied ? "public_scan.badge.copied" : "public_scan.badge.copy")}
      </Button>
    </Box>
  );
};
