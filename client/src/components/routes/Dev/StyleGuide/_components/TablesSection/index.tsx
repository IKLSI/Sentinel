import type React from "react";
import { useTranslation } from "react-i18next";
import { ProjectsTable } from "@/components/routes/Dev/StyleGuide/_components/ProjectsTable";
import { Specimen } from "@/components/routes/Dev/StyleGuide/_components/Specimen";

export const TablesSection: React.FC = () => {
  const { t } = useTranslation();

  return (
    <Specimen
      title={t("style_guide.tables.data")}
      note={t("style_guide.tables.data_note")}
      source="configs/themes/components/tables.ts"
    >
      <ProjectsTable />
    </Specimen>
  );
};
