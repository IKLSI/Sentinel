import CloseRounded from "@mui/icons-material/CloseRounded";
import ImageOutlined from "@mui/icons-material/ImageOutlined";
import InsertDriveFileOutlined from "@mui/icons-material/InsertDriveFileOutlined";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import IconButton from "@mui/material/IconButton";
import type React from "react";
import { useTranslation } from "react-i18next";
import {
  CHIP_SX,
  CLICKABLE_CHIP_SX,
} from "@/components/ui/common/AttachmentChip/constants";
import type { AttachmentChipProps } from "@/components/ui/common/types";
import { TEXT_ELLIPSIS_SX } from "@/constants/display";

export const AttachmentChip: React.FC<AttachmentChipProps> = ({
  attachment,
  onClick,
  onRemove,
}) => {
  const { t } = useTranslation();
  const content = (
    <>
      {attachment.isImage ? (
        <ImageOutlined sx={{ fontSize: 13, flexShrink: 0 }} />
      ) : (
        <InsertDriveFileOutlined sx={{ fontSize: 13, flexShrink: 0 }} />
      )}
      <Box component="span" sx={TEXT_ELLIPSIS_SX}>
        {attachment.fileName}
      </Box>
      {onRemove && (
        <IconButton
          type="button"
          aria-label={t("common.remove_attachment", {
            name: attachment.fileName,
          })}
          onClick={(e: React.MouseEvent) => {
            e.stopPropagation();
            onRemove();
          }}
          sx={{
            p: 0,
            display: "grid",
            placeItems: "center",
            color: "var(--muted2)",
            borderRadius: "50%",
            width: "14px",
            height: "14px",
            flexShrink: 0,
            "&:hover": { color: "var(--text-secondary)" },
          }}
        >
          <CloseRounded sx={{ fontSize: 11 }} />
        </IconButton>
      )}
    </>
  );

  return onClick ? (
    <ButtonBase onClick={onClick} sx={CLICKABLE_CHIP_SX}>
      {content}
    </ButtonBase>
  ) : (
    <Box sx={CHIP_SX}>{content}</Box>
  );
};
