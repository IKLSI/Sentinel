import Box from "@mui/material/Box";
import { memo } from "react";
import {
  badgeSx,
  ECOSYSTEM_COLORS,
  FALLBACK_COLOR,
  logoSx,
} from "@/components/features/Projects/DependenciesTab/_components/EcosystemBadge/constants";
import type { Props } from "@/components/features/Projects/DependenciesTab/_components/EcosystemBadge/types";
import { ECOSYSTEM_LOGO_URLS, ecosystemLabel } from "@/constants/ecosystems";

export const EcosystemBadge = memo<Props>(({ ecosystem }) => {
  const label = ecosystemLabel(ecosystem);
  const logoUrl = ECOSYSTEM_LOGO_URLS[label];

  return (
    <Box component="span" sx={badgeSx}>
      {logoUrl && (
        <Box
          component="span"
          aria-hidden
          sx={logoSx(logoUrl, ECOSYSTEM_COLORS[ecosystem] ?? FALLBACK_COLOR)}
        />
      )}
      {label}
    </Box>
  );
});
EcosystemBadge.displayName = "EcosystemBadge";
