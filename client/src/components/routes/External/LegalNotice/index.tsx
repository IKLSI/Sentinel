import type React from "react";
import { LegalDocument } from "@/components/features/Legal/LegalDocument";
import { SECTIONS } from "@/components/routes/External/LegalNotice/constants";

export const LegalNoticePage: React.FC = () => (
  <LegalDocument
    documentId="legal-notice"
    prefix="legal_notice"
    sections={SECTIONS}
  />
);
