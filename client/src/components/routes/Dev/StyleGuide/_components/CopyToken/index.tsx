import ContentCopyOutlined from "@mui/icons-material/ContentCopyOutlined";
import ButtonBase from "@mui/material/ButtonBase";
import type React from "react";
import { useTranslation } from "react-i18next";
import type { Props } from "@/components/routes/Dev/StyleGuide/_components/CopyToken/types";
import { useCopyToken } from "@/components/routes/Dev/StyleGuide/hooks";

export const CopyToken: React.FC<Props> = ({ token }) => {
  const { t } = useTranslation();
  const copy = useCopyToken();

  return (
    <ButtonBase
      onClick={() => void copy(token)}
      aria-label={t("style_guide.copy_token", { token: `--${token}` })}
      sx={{
        gap: "6px",
        px: "6px",
        py: "2px",
        mx: "-6px",
        borderRadius: "var(--r-sm)",
        fontFamily: "var(--font-mono)",
        fontSize: "12px",
        color: "var(--text)",
        "& svg": { opacity: 0, transition: "opacity 0.15s" },
        "&:hover, &.Mui-focusVisible": { background: "var(--accent-subtle)" },
        "&:hover svg, &.Mui-focusVisible svg": { opacity: 1 },
      }}
    >
      --{token}
      <ContentCopyOutlined sx={{ fontSize: 12, color: "var(--muted2)" }} />
    </ButtonBase>
  );
};
