import OpenInNewRounded from "@mui/icons-material/OpenInNewRounded";
import Box from "@mui/material/Box";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import { memo } from "react";
import { useTranslation } from "react-i18next";
import {
  riskConfigOf,
  vulnerabilityReferenceUrl,
} from "@/components/features/Projects/helpers";
import {
  advisoryLinkSx,
  boxSx,
  boxTitleSx,
  captionSx,
  cellSx,
  descriptionSx,
  EXTERNAL_ICON_SX,
  fixVersionSx,
  gridSx,
  reasonSx,
  reasonsSx,
  statusLineSx,
} from "@/components/features/Projects/VulnerabilitiesTab/_components/VulnDetail/constants";
import type { Props } from "@/components/features/Projects/VulnerabilitiesTab/_components/VulnDetail/types";
import { riskDetails } from "@/components/features/Projects/VulnerabilitiesTab/formatters";
import { VersionChange } from "@/components/ui/common/VersionChange";

export const VulnDetail = memo<Props>(({ vuln, columnCount }) => {
  const { t } = useTranslation();
  const risk = riskConfigOf(vuln);

  return (
    <TableRow>
      <TableCell colSpan={columnCount} sx={cellSx}>
        <Box sx={gridSx}>
          <Box component="section" sx={boxSx}>
            <Box component="h4" sx={boxTitleSx}>
              {t("tech_health.vuln_detail.description")}
            </Box>
            <Box sx={descriptionSx}>{vuln.description}</Box>
            <Box
              component="a"
              href={vulnerabilityReferenceUrl(vuln)}
              target="_blank"
              rel="noopener noreferrer"
              sx={advisoryLinkSx}
            >
              {t("tech_health.vuln_detail.advisory")}
              <OpenInNewRounded sx={EXTERNAL_ICON_SX} />
            </Box>
          </Box>

          <Box component="section" sx={boxSx}>
            <Box component="h4" sx={boxTitleSx}>
              {t("tech_health.vuln_detail.risk")}
            </Box>
            <Box component="ul" sx={reasonsSx}>
              {riskDetails(vuln, t).map((line) => (
                <Box
                  component="li"
                  key={String(line)}
                  sx={reasonSx(risk.color)}
                >
                  {line}
                </Box>
              ))}
            </Box>
          </Box>

          <Box component="section" sx={boxSx}>
            <Box component="h4" sx={boxTitleSx}>
              {t("tech_health.vuln_detail.fix")}
            </Box>
            {vuln.fixedVersion ? (
              <>
                <VersionChange
                  sx={fixVersionSx}
                  current={vuln.dependencyVersion}
                  target={vuln.fixedVersion}
                  targetColor="var(--green)"
                  targetBold
                />
                <Box component="span" sx={captionSx}>
                  {t("tech_health.vuln_detail.fix_action", {
                    name: vuln.dependencyName,
                    version: vuln.fixedVersion,
                  })}
                </Box>
              </>
            ) : (
              <Box component="span" sx={statusLineSx("var(--muted2)")}>
                {t("tech_health.vuln_detail.no_fix")}
              </Box>
            )}
          </Box>
        </Box>
      </TableCell>
    </TableRow>
  );
});
VulnDetail.displayName = "VulnDetail";
