import Inventory2Outlined from "@mui/icons-material/Inventory2Outlined";
import SubdirectoryArrowRightRounded from "@mui/icons-material/SubdirectoryArrowRightRounded";
import Box from "@mui/material/Box";
import { memo } from "react";
import { useTranslation } from "react-i18next";
import {
  libraryCellSx,
  libraryTextSx,
  manifestPathSx,
  mutedSx,
  RELATION_ICON_SX,
  relationIconSx,
  statusSx,
  typeSx,
  versionSx,
  vulnCountSx,
} from "@/components/features/Projects/DependenciesTab/_components/DependencyRow/constants";
import type { Props } from "@/components/features/Projects/DependenciesTab/_components/DependencyRow/types";
import { EcosystemBadge } from "@/components/features/Projects/DependenciesTab/_components/EcosystemBadge";
import { statusOf } from "@/components/features/Projects/DependenciesTab/helpers";
import { FindingTicketCell } from "@/components/features/Projects/FindingTicketCell";
import { DEPENDENCY_TYPE_PROD } from "@/components/features/Projects/filters";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { COLORS as STATUS_COLORS } from "@/components/ui/common/StatusChip/constants";
import { TruncatedText } from "@/components/ui/common/TruncatedText";
import { TD } from "@/components/ui/common/table/TD";
import { TR } from "@/components/ui/common/table/TR";
import { VersionChange } from "@/components/ui/common/VersionChange";
import { NO_VALUE } from "@/constants/display";
import { FindingKind } from "@/enums";

export const DependencyRow = memo<Props>(({ dependency }) => {
  const { t } = useTranslation();
  const status = statusOf(dependency);
  const vulnCount = dependency.vulnerabilities.length;
  const isProd = dependency.type === DEPENDENCY_TYPE_PROD;
  const { isDirect } = dependency;

  return (
    <TR>
      <TD>
        <Box sx={libraryCellSx}>
          <AppTooltip
            title={t(
              isDirect
                ? "tech_health.dep.relation_direct_hint"
                : "tech_health.dep.relation_transitive_hint",
            )}
          >
            <Box
              component="span"
              aria-label={t(
                isDirect
                  ? "tech_health.dep.relation_direct"
                  : "tech_health.dep.relation_transitive",
              )}
              sx={relationIconSx(isDirect)}
            >
              {isDirect ? (
                <Inventory2Outlined sx={RELATION_ICON_SX} />
              ) : (
                <SubdirectoryArrowRightRounded sx={RELATION_ICON_SX} />
              )}
            </Box>
          </AppTooltip>
          <Box sx={libraryTextSx}>
            <TruncatedText
              mono
              strong
              fontSize="12.5px"
              text={dependency.name}
            />
            {dependency.manifestPath && (
              <Box sx={manifestPathSx}>
                <TruncatedText fontSize="11px" text={dependency.manifestPath} />
              </Box>
            )}
          </Box>
        </Box>
      </TD>
      <TD>
        <EcosystemBadge ecosystem={dependency.ecosystem} />
      </TD>
      <TD>
        <Box component="span" sx={typeSx(isProd)}>
          {t(isProd ? "tech_health.dep.type_prod" : "tech_health.dep.type_dev")}
        </Box>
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
        <Box component="span" sx={statusSx(STATUS_COLORS[status.variant])}>
          {t(status.labelKey)}
        </Box>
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
