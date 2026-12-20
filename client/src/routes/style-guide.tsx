import { createFileRoute, notFound } from "@tanstack/react-router";
import { StyleGuidePage } from "@/components/routes/Dev/StyleGuide";

export const Route = createFileRoute("/style-guide")({
  beforeLoad: () => {
    if (!import.meta.env.DEV) throw notFound();
  },
  component: StyleGuidePage,
});
