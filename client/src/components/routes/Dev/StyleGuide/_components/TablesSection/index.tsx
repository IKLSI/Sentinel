import type React from "react";
import { ProjectsTable } from "@/components/routes/Dev/StyleGuide/_components/ProjectsTable";
import { Specimen } from "@/components/routes/Dev/StyleGuide/_components/Specimen";
import { useT } from "@/contexts/I18nContext";

export const TablesSection: React.FC = () => {
  const t = useT();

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
