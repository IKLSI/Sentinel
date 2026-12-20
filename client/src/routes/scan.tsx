import { createFileRoute } from "@tanstack/react-router";
import { ScanPage } from "@/components/routes/External/Scan";
import type { ScanSearch } from "@/components/routes/External/Scan/types";

export const Route = createFileRoute("/scan")({
  validateSearch: (search: Record<string, unknown>): ScanSearch => ({
    repo: typeof search.repo === "string" ? search.repo : undefined,
  }),
  component: ScanPage,
});
