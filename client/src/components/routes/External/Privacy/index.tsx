import type React from "react";
import { LegalDocument } from "@/components/features/Legal/LegalDocument";
import { SECTIONS } from "@/components/routes/External/Privacy/constants";

export const PrivacyPage: React.FC = () => (
  <LegalDocument documentId="privacy" prefix="privacy" sections={SECTIONS} />
);
