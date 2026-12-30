import UpgradeOutlined from "@mui/icons-material/UpgradeOutlined";
import type React from "react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { libraryBannerSx } from "@/components/routes/App/ProjectDetail/_components/LibraryUpdateAction/constants";
import type { Props } from "@/components/routes/App/ProjectDetail/_components/LibraryUpdateAction/types";
import { LibraryUpdateModal } from "@/components/routes/App/ProjectDetail/_components/LibraryUpdateModal";
import { RemediationBanner } from "@/components/routes/App/ProjectDetail/_components/RemediationBanner";
import { useSnackbar } from "@/contexts/SnackbarContext";
import { useStartLibraryUpdateMutation } from "@/domains/projects/mutations";
import { useLibraryUpdatesQuery } from "@/domains/projects/queries";
import { pluralKey } from "@/helpers/plural";
import { useApiErrorSnackbar } from "@/hooks/useApiErrorSnackbar";

export const LibraryUpdateAction: React.FC<Props> = ({ projectId }) => {
  const { t } = useTranslation();
  const { popSnackbar } = useSnackbar();
  const [selecting, setSelecting] = useState(false);
  const { data: updates } = useLibraryUpdatesQuery(projectId);
  const startMutation = useStartLibraryUpdateMutation();
  const onStartError = useApiErrorSnackbar("tech_health.library_update.error");

  if (!updates) return null;

  const count = updates.minor.length + updates.major.length;
  const failureCode =
    updates.remediation?.status === "Failed"
      ? updates.remediation.failureCode
      : null;

  const hint = () => {
    if (failureCode) return t(failureCode);
    if (updates.major.length > 0)
      return t("tech_health.library_update.major_available", {
        count: updates.major.length,
      });
    return t("tech_health.library_update.hint");
  };

  const handleSubmit = (majorUpdates: string[]) =>
    startMutation.mutate(
      { id: projectId, data: { majorUpdates } },
      {
        onSuccess: () => {
          setSelecting(false);
          popSnackbar(t("tech_health.library_update.started"), "success");
        },
        onError: onStartError,
      },
    );

  return (
    <>
      <RemediationBanner
        title={t(pluralKey("tech_health.library_update.banner_title", count), {
          count,
        })}
        hint={hint()}
        icon={UpgradeOutlined}
        labels={{
          start: t("tech_health.library_update.action"),
          retry: t("tech_health.library_update.retry"),
          inProgress: t("tech_health.library_update.in_progress"),
          opened: t("tech_health.library_update.opened"),
        }}
        canStart={updates.available && count > 0}
        starting={startMutation.isPending}
        remediation={updates.remediation}
        onStart={() => setSelecting(true)}
        sx={libraryBannerSx}
      />
      {selecting && (
        <LibraryUpdateModal
          updates={updates}
          pending={startMutation.isPending}
          onClose={() => setSelecting(false)}
          onSubmit={handleSubmit}
        />
      )}
    </>
  );
};
