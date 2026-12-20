import { createFileRoute } from "@tanstack/react-router";
import { ResetPasswordPage } from "@/components/routes/External/ResetPassword";
import type { ResetPasswordSearch } from "@/components/routes/External/ResetPassword/types";

export const Route = createFileRoute("/reset-password")({
  validateSearch: (search: Record<string, unknown>): ResetPasswordSearch => ({
    token: typeof search.token === "string" ? search.token : undefined,
  }),
  component: ResetPasswordPage,
});
