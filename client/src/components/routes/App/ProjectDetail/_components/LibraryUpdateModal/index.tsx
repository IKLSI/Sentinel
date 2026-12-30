import Box from "@mui/material/Box";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import type React from "react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  checkboxLabelSx,
  helpSx,
  listSx,
  sectionTitleSx,
} from "@/components/routes/App/ProjectDetail/_components/LibraryUpdateModal/constants";
import type { Props } from "@/components/routes/App/ProjectDetail/_components/LibraryUpdateModal/types";
import { LibraryUpdateRow } from "@/components/routes/App/ProjectDetail/_components/LibraryUpdateRow";
import { FormModal } from "@/components/ui/common/modal/FormModal";

export const LibraryUpdateModal: React.FC<Props> = ({
  updates,
  pending,
  onClose,
  onSubmit,
}) => {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<string[]>([]);

  const toggle = (key: string) =>
    setSelected((current) =>
      current.includes(key)
        ? current.filter((selectedKey) => selectedKey !== key)
        : [...current, key],
    );

  return (
    <FormModal
      open
      onClose={onClose}
      title={t("tech_health.library_update.dialog_title")}
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(selected);
      }}
      submitLabel={t("tech_health.library_update.submit")}
      pending={pending}
      disabled={updates.minor.length === 0 && selected.length === 0}
    >
      {updates.minor.length > 0 && (
        <>
          <Box sx={sectionTitleSx}>
            {t("tech_health.library_update.minor_section", {
              count: updates.minor.length,
            })}
          </Box>
          <Box sx={listSx}>
            {updates.minor.map((update) => (
              <LibraryUpdateRow key={update.key} update={update} />
            ))}
          </Box>
        </>
      )}
      {updates.major.length > 0 && (
        <>
          <Box sx={sectionTitleSx}>
            {t("tech_health.library_update.major_section", {
              count: updates.major.length,
            })}
          </Box>
          <Box sx={helpSx}>{t("tech_health.library_update.major_help")}</Box>
          <Box sx={listSx}>
            {updates.major.map((update) => (
              <FormControlLabel
                key={update.key}
                sx={checkboxLabelSx}
                label={<LibraryUpdateRow update={update} />}
                control={
                  <Checkbox
                    size="small"
                    sx={{ p: 0 }}
                    checked={selected.includes(update.key)}
                    onChange={() => toggle(update.key)}
                  />
                }
              />
            ))}
          </Box>
        </>
      )}
    </FormModal>
  );
};
