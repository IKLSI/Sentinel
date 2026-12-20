import type React from "react";
import { Specimen } from "@/components/routes/Dev/StyleGuide/components/Specimen";
import { ProjectsTable } from "@/components/routes/Dev/StyleGuide/components/TablesSection/components/ProjectsTable";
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
