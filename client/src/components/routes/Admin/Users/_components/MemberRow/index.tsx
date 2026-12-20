import BlockOutlined from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlineOutlined from "@mui/icons-material/CheckCircleOutlineOutlined";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import MenuItem from "@mui/material/MenuItem";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import type React from "react";
import { useTranslation } from "react-i18next";
import {
  CELL_TEXT_SX,
  NAME_SX,
  ROLE_OPTION_SX,
  ROLE_SELECT_SX,
  ROW_SX,
} from "@/components/routes/Admin/Users/_components/MemberRow/constants";
import type { Props } from "@/components/routes/Admin/Users/_components/MemberRow/types";
import { TonePill } from "@/components/ui/common/TonePill";
import { TruncatedText } from "@/components/ui/common/TruncatedText";
import { RowActions } from "@/components/ui/common/table/RowActions";
import { NO_VALUE } from "@/constants/display";
import { ROLE_LABEL_KEYS, USER_ROLES } from "@/constants/roles";
import { UserAccessStatus } from "@/enums";
import { formatRelativeToNow } from "@/formatters/date";
import { useLanguage } from "@/hooks/useLanguage";

export const MemberRow: React.FC<Props> = ({
  member,
  isCurrentUser,
  busy,
  onToggleAccessStatus,
  onRoleChange,
}) => {
  const { t } = useTranslation();
  const { culture } = useLanguage();
  const isActive = member.accessStatus === UserAccessStatus.Active;

  return (
    <TableRow hover sx={ROW_SX}>
      <TableCell>
        <Box sx={NAME_SX}>
          <TruncatedText
            text={`${member.firstName} ${member.lastName}`}
            fontSize="13px"
            strong
          />
        </Box>
      </TableCell>
      <TableCell>
        <Box sx={CELL_TEXT_SX}>
          <TruncatedText text={member.email} fontSize="13px" />
        </Box>
      </TableCell>
      <TableCell>
        {isCurrentUser ? (
          <Box sx={CELL_TEXT_SX}>{t(ROLE_LABEL_KEYS[member.role])}</Box>
        ) : (
          <TextField
            select
            size="small"
            fullWidth
            value={member.role}
            onChange={(e) => {
              const role = USER_ROLES.find((r) => r === e.target.value);
              if (role) onRoleChange(member, role);
            }}
            disabled={busy}
            slotProps={{
              htmlInput: { "aria-label": t("settings.members.col_role") },
            }}
            sx={ROLE_SELECT_SX}
          >
            {USER_ROLES.map((role) => (
              <MenuItem key={role} value={role} sx={ROLE_OPTION_SX}>
                {t(ROLE_LABEL_KEYS[role])}
              </MenuItem>
            ))}
          </TextField>
        )}
      </TableCell>
      <TableCell>
        <TonePill tone={isActive ? "var(--green)" : "var(--red)"}>
          {isActive
            ? t("settings.members.status_active")
            : t("settings.members.status_suspended")}
        </TonePill>
      </TableCell>
      <TableCell>
        <Box sx={CELL_TEXT_SX}>
          {member.lastLoginAt
            ? formatRelativeToNow(member.lastLoginAt, culture)
            : NO_VALUE}
        </Box>
      </TableCell>
      <TableCell align="center">
        {!isCurrentUser &&
          (busy ? (
            <CircularProgress size={13} />
          ) : (
            <RowActions
              actions={[
                {
                  icon: isActive ? (
                    <BlockOutlined sx={{ fontSize: 15 }} />
                  ) : (
                    <CheckCircleOutlineOutlined sx={{ fontSize: 15 }} />
                  ),
                  label: isActive
                    ? t("settings.members.suspend")
                    : t("settings.members.reactivate"),
                  onClick: () => onToggleAccessStatus(member),
                  color: isActive ? "red" : "green",
                },
              ]}
            />
          ))}
      </TableCell>
    </TableRow>
  );
};
