import { useCallback, useEffect, useState } from "react";
import { useT } from "@/contexts/I18nContext";
import { useSnackbar } from "@/contexts/SnackbarContext";
import { useTheme } from "@/contexts/ThemeContext";
import type { Theme } from "@/enums";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";

interface ResolvedVars {
  theme: Theme | null;
  values: Record<string, string>;
}

const readCssVars = (names: readonly string[]) => {
  const styles = getComputedStyle(document.documentElement);
  return Object.fromEntries(
    names.map((name) => [name, styles.getPropertyValue(`--${name}`).trim()]),
  );
};

export const useResolvedCssVars = (names: readonly string[]) => {
  const { theme } = useTheme();
  const [resolved, setResolved] = useState<ResolvedVars>({
    theme: null,
    values: {},
  });

  useEffect(() => {
    setResolved({ theme, values: readCssVars(names) });
  }, [names, theme]);

  return resolved.values;
};

export const useCopyToken = () => {
  const t = useT();
  const { popSnackbar } = useSnackbar();
  const { copy } = useCopyToClipboard();

  return useCallback(
    async (token: string) => {
      if (await copy(`var(--${token})`))
        popSnackbar(
          t("style_guide.copied", { token: `--${token}` }),
          "success",
        );
    },
    [copy, t, popSnackbar],
  );
};
