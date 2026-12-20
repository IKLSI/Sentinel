import Box from "@mui/material/Box";
import { memo } from "react";
import { useTranslation } from "react-i18next";
import {
  ecosystemSx,
  manifestPathSx,
  mutedSx,
  versionSx,
  vulnCountSx,
} from "@/components/features/Projects/DependenciesTab/_components/DependencyRow/constants";
import type { Props } from "@/components/features/Projects/DependenciesTab/_components/DependencyRow/types";
import { statusOf } from "@/components/features/Projects/DependenciesTab/helpers";
import { FindingTicketCell } from "@/components/features/Projects/FindingTicketCell";
import { DEPENDENCY_TYPE_PROD } from "@/components/features/Projects/filters";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { StatusChip } from "@/components/ui/common/StatusChip";
import { TruncatedText } from "@/components/ui/common/TruncatedText";
import { TD } from "@/components/ui/common/table/TD";
import { TR } from "@/components/ui/common/table/TR";
import { VersionChange } from "@/components/ui/common/VersionChange";
import { NO_VALUE } from "@/constants/display";
import { ecosystemLabel } from "@/constants/ecosystems";
import { FindingKind } from "@/enums";

export const DependencyRow = memo<Props>(({ dependency, index }) => {
  const { t } = useTranslation();
  const status = statusOf(dependency);
  const vulnCount = dependency.vulnerabilities.length;

  return (
    <TR index={index}>
      <TD>
        <TruncatedText mono strong text={dependency.name} />
        {dependency.manifestPath && (
          <Box sx={manifestPathSx}>
            <TruncatedText text={dependency.manifestPath} />
          </Box>
        )}
      </TD>
      <TD>
        <Box component="span" sx={ecosystemSx}>
          {ecosystemLabel(dependency.ecosystem)}
        </Box>
      </TD>
      <TD>
        <StatusChip variant="gray">
          {t(
            dependency.type === DEPENDENCY_TYPE_PROD
              ? "tech_health.dep.type_prod"
              : "tech_health.dep.type_dev",
          )}
        </StatusChip>
      </TD>
      <TD>
        <StatusChip variant="gray">
          {t(
            dependency.isDirect
              ? "tech_health.dep.relation_direct"
              : "tech_health.dep.relation_transitive",
          )}
        </StatusChip>
      </TD>
      <TD muted>
        <VersionChange
          sx={versionSx}
          currentColor="inherit"
          current={
            dependency.isVersionPinned ? (
              dependency.currentVersion
            ) : (
              <AppTooltip title={t("tech_health.version.range_hint")}>
                <span>{`≥ ${dependency.currentVersion}`}</span>
              </AppTooltip>
            )
          }
          target={
            dependency.latestVersion &&
            dependency.latestVersion !== dependency.currentVersion
              ? dependency.latestVersion
              : undefined
          }
          targetColor="var(--orange)"
          targetBold
        />
      </TD>
      <TD>
        <StatusChip variant={status.variant}>{t(status.labelKey)}</StatusChip>
      </TD>
      <TD align="center">
        {vulnCount > 0 ? (
          <Box component="span" sx={vulnCountSx}>
            {vulnCount}
          </Box>
        ) : (
          <Box component="span" sx={mutedSx}>
            {NO_VALUE}
          </Box>
        )}
      </TD>
      <TD align="center">
        <FindingTicketCell
          kind={FindingKind.OutdatedDependency}
          findingKey={dependency.findingKey}
          linkedTicket={dependency.linkedTicket}
          actionable={dependency.isOutdated}
        />
      </TD>
    </TR>
  );
});
DependencyRow.displayName = "DependencyRow";
