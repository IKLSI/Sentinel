import { createFileRoute } from "@tanstack/react-router";
import { OrganisationPage } from "@/components/routes/Admin/Organisation";

export const Route = createFileRoute("/_authenticated/_admin/organisation")({
  component: OrganisationPage,
});
