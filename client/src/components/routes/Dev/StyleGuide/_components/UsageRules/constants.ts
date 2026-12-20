import CheckOutlined from "@mui/icons-material/CheckOutlined";
import CloseOutlined from "@mui/icons-material/CloseOutlined";

export const RULE_STYLES = {
  do: {
    Icon: CheckOutlined,
    color: "var(--green)",
    labelKey: "style_guide.rules.do",
  },
  dont: {
    Icon: CloseOutlined,
    color: "var(--red)",
    labelKey: "style_guide.rules.dont",
  },
} as const;
