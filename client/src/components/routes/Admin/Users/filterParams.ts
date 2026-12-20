import BadgeOutlined from "@mui/icons-material/BadgeOutlined";
import ToggleOnOutlined from "@mui/icons-material/ToggleOnOutlined";
import { buildFilterLabels } from "@/components/ui/forms/FilterBuilder/labels";
import { labelledOptions } from "@/components/ui/forms/FilterBuilder/options";
import { createFilterSearchParams } from "@/components/ui/forms/FilterBuilder/searchParams";
import type {
  FilterBuilderLabels,
  FilterFieldDefinition,
} from "@/components/ui/forms/FilterBuilder/types";
import { ROLE_LABEL_KEYS, USER_ROLES } from "@/constants/roles";
import type { UserCriteriaFilters } from "@/domains/users/types";
import { UserAccessStatus } from "@/enums";
import type { Translate } from "@/types/i18n";

const USER_FILTER_FIELDS = {
  role: "role",
  status: "status",
} as const;

type UserFilterField =
  (typeof USER_FILTER_FIELDS)[keyof typeof USER_FILTER_FIELDS];

export type UserFiltersSearch = Partial<Record<UserFilterField, string>>;

export const {
  criterionFromSearch,
  searchFromCriterion,
  sanitizeSearch: sanitizeUserFiltersSearch,
  queryFromCriterion,
} = createFilterSearchParams<UserFilterField, UserCriteriaFilters>(
  USER_FILTER_FIELDS,
);

export const buildUserFilterFields = (
  t: Translate,
): FilterFieldDefinition[] => [
  {
    key: USER_FILTER_FIELDS.role,
    label: t("settings.members.col_role"),
    icon: BadgeOutlined,
    options: labelledOptions(t, USER_ROLES, ROLE_LABEL_KEYS),
  },
  {
    key: USER_FILTER_FIELDS.status,
    label: t("settings.members.col_status"),
    icon: ToggleOnOutlined,
    options: [
      {
        value: UserAccessStatus.Active,
        label: t("settings.members.status_active"),
      },
      {
        value: UserAccessStatus.Suspended,
        label: t("settings.members.status_suspended"),
      },
    ],
  },
];

export const buildUserFilterLabels = (t: Translate): FilterBuilderLabels =>
  buildFilterLabels(t, "settings.members.filter_");
