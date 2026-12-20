import { createFileRoute } from "@tanstack/react-router";
import { LegalNoticePage } from "@/components/routes/External/LegalNotice";

export const Route = createFileRoute("/legal-notice")({
  component: LegalNoticePage,
});
