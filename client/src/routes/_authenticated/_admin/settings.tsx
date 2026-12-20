import { createFileRoute } from "@tanstack/react-router";
import { SettingsPage } from "@/components/routes/Admin/Settings";

export const Route = createFileRoute("/_authenticated/_admin/settings")({
  component: SettingsPage,
});
