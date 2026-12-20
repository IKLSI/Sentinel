import type { RegisterFormValues } from "@/components/features/Auth/schemas";

export const EMPTY_FORM: RegisterFormValues = {
  organizationName: "",
  firstName: "",
  lastName: "",
  email: "",
  password: "",
};

export const LEGAL_LINK_PROPS = {
  target: "_blank",
  rel: "noopener noreferrer",
  sx: {
    color: "var(--accent)",
    fontWeight: 600,
    textDecoration: "none",
    "&:hover": { textDecoration: "underline" },
  },
} as const;
