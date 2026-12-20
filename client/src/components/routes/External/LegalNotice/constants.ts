import type { LegalSection } from "@/components/features/Legal/types";

export const SECTIONS: LegalSection[] = [
  {
    id: "publisher",
  },
  {
    id: "hosting",
    entryKeys: [
      "legal_notice.hosting.provider",
      "legal_notice.hosting.address",
      "legal_notice.hosting.phone",
      "legal_notice.hosting.frontend_provider",
      "legal_notice.hosting.frontend_address",
      "legal_notice.hosting.frontend_contact",
      "legal_notice.hosting.backend_provider",
      "legal_notice.hosting.backend_address",
      "legal_notice.hosting.backend_contact",
    ],
  },
];
