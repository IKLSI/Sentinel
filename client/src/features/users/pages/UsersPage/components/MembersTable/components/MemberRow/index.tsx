import type React from "react";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import MenuItem from "@mui/material/MenuItem";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import BlockOutlined from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlineOutlined from "@mui/icons-material/CheckCircleOutlineOutlined";
import { formatRelativeToNow } from "@/formatters/date";
import { RowActions } from "@/components/ui/common/table/RowActions";
import { useI18n } from "@/contexts/I18nContext";
import type { User } from "@/domains/users/types";
import { UserAccessStatus, type UserRole } from "@/enums";
import { ROLE_LABEL_KEYS, USER_ROLES } from "@/constants/roles";
import { TEXT_ELLIPSIS_SX } from "@/constants/display";
import { NO_VALUE } from "@/constants/display";

interface Props {
  member: User;
  isCurrentUser: boolean;
  busy: boolean;
  onToggleAccessStatus: (member: User) => void;
  onRoleChange: (member: User, role: UserRole) => void;
}

export const MemberRow: React.FC<Props> = ({
  member,
  isCurrentUser,
  busy,
  onToggleAccessStatus,
  onRoleChange,
}) => {
  const { t, culture } = useI18n();
  const isActive = member.accessStatus === UserAccessStatus.Active;

  return (
    <TableRow hover>
      <TableCell>
        <Box sx={{ minWidth: 0 }}>
          <Box
            sx={{
              fontWeight: 600,
              color: "var(--text)",
              lineHeight: 1.3,
              ...TEXT_ELLIPSIS_SX,
            }}
          >
            {member.firstName} {member.lastName}
          </Box>
          <Box
            sx={{
              color: "var(--muted2)",
              fontSize: "11px",
              ...TEXT_ELLIPSIS_SX,
            }}
          >
            {member.email}
          </Box>
        </Box>
      </TableCell>
      <TableCell sx={{ py: "6px" }}>
        {isCurrentUser ? (
          <Box sx={{ color: "var(--text)", lineHeight: 1.3 }}>
            {t(ROLE_LABEL_KEYS[member.role])}
          </Box>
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
            sx={{ "& .MuiSelect-select": { fontSize: "12px", py: "4px" } }}
          >
            {USER_ROLES.map((role) => (
              <MenuItem key={role} value={role} sx={{ fontSize: "12px" }}>
                {t(ROLE_LABEL_KEYS[role])}
              </MenuItem>
            ))}
          </TextField>
        )}
      </TableCell>
      <TableCell>
        <Box
          sx={{
            fontWeight: 400,
            color: "var(--text)",
            lineHeight: 1.3,
          }}
        >
          {isActive
            ? t("settings.members.status_active")
            : t("settings.members.status_suspended")}
        </Box>
      </TableCell>
      <TableCell sx={{ color: "var(--muted2)", fontSize: "11px" }}>
        {member.lastLoginAt
          ? formatRelativeToNow(member.lastLoginAt, culture)
          : NO_VALUE}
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
