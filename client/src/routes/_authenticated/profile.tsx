import { createFileRoute } from "@tanstack/react-router";
import { ProfilePage } from "@/components/routes/App/Profile";

export const Route = createFileRoute("/_authenticated/profile")({
  component: ProfilePage,
});
