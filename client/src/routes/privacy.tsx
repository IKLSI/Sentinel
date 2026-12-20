import { createFileRoute } from "@tanstack/react-router";
import { PrivacyPage } from "@/components/routes/External/Privacy";

export const Route = createFileRoute("/privacy")({
  component: PrivacyPage,
});
