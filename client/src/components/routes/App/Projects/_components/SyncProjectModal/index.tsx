import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import type React from "react";
import { useDeferredValue, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { RepoList } from "@/components/routes/App/Projects/_components/RepoList";
import {
  emptyRepoListSubtitle,
  emptyRepoListTitle,
  importButtonLabel,
} from "@/components/routes/App/Projects/_components/SyncProjectModal/helpers";
import {
  useImportRepos,
  useRepoSelection,
} from "@/components/routes/App/Projects/_components/SyncProjectModal/hooks";
import type { Props } from "@/components/routes/App/Projects/_components/SyncProjectModal/types";
import { AppModal } from "@/components/ui/common/modal/AppModal";
import { ModalActions } from "@/components/ui/common/modal/ModalActions";
import { ScanFrequencyPicker } from "@/components/ui/forms/ScanFrequencyPicker";
import { SearchInput } from "@/components/ui/forms/SearchInput";
import { useAvailableReposQuery } from "@/domains/projects/queries";
import { ScanFrequency } from "@/enums";

const sectionLabelSx = {
  typography: "label",
  color: "var(--text)",
} as const;

const PAPER_SX = { maxHeight: "600px" } as const;

export const SyncProjectModal: React.FC<Props> = ({ onClose }) => {
  const { t } = useTranslation();
  const availableReposQuery = useAvailableReposQuery();
  const repos = useMemo(
    () => availableReposQuery.data?.repos ?? [],
    [availableReposQuery.data],
  );
  const hasToken = availableReposQuery.data?.hasToken ?? true;
  const fetchFailed = availableReposQuery.data?.fetchFailed ?? false;
  const fetchFailedStatusCode =
    availableReposQuery.data?.fetchFailedStatusCode ?? null;
  const loading = availableReposQuery.isLoading;
  const error = availableReposQuery.isError;
  const { importRepos, importing } = useImportRepos(onClose);
  const [search, setSearch] = useState("");
  const [scanFrequency, setScanFrequency] = useState<ScanFrequency>(
    ScanFrequency.Weekly,
  );
  const deferredSearch = useDeferredValue(search);

  const visible = useMemo(() => {
    const needle = deferredSearch.toLowerCase();
    return repos.filter((r) => r.name.toLowerCase().includes(needle));
  }, [repos, deferredSearch]);

  const visibleUrls = useMemo(() => visible.map((r) => r.url), [visible]);
  const { selected, toggle, selectAll } = useRepoSelection(visibleUrls);

  const handleImport = () => {
    if (selected.size === 0) return;
    importRepos(
      repos.filter((r) => selected.has(r.url)),
      scanFrequency,
    );
  };

  return (
    <AppModal
      open
      onClose={onClose}
      title={t("projects.import_modal.title")}
      pending={importing}
      flushContent
      paperSx={PAPER_SX}
      actions={
        <ModalActions
          onCancel={onClose}
          cancelLabel={t("projects.import_modal.cancel")}
          confirmLabel={importButtonLabel(t, selected.size)}
          pendingLabel={t("projects.import_modal.importing")}
          pending={importing}
          disabled={selected.size === 0}
          onConfirm={handleImport}
        />
      }
    >
      <Box sx={{ px: "20px", pt: "16px", flexShrink: 0 }}>
        <SearchInput
          autoFocus
          value={search}
          onChange={setSearch}
          placeholder={t("projects.search_placeholder")}
          width="100%"
          sx={{ background: "var(--bg)" }}
        />
      </Box>

      <Box
        sx={{
          px: "20px",
          pt: "14px",
          pb: "6px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexShrink: 0,
        }}
      >
        <Box sx={sectionLabelSx}>{t("projects.sync_modal.projects_label")}</Box>
        {!loading && !error && repos.length > 0 && (
          <Link
            component="button"
            type="button"
            underline="none"
            onClick={selectAll}
            sx={{
              color: "var(--accent)",
              fontSize: "12px",
              fontWeight: 600,
              transition: "color 0.12s",
              "&:hover": { color: "var(--accent2)" },
            }}
          >
            {t("projects.import_modal.select_all")}
          </Link>
        )}
      </Box>

      <RepoList
        loading={loading}
        error={error}
        hasRepos={repos.length > 0}
        visible={visible}
        selected={selected}
        onToggle={toggle}
        emptyTitle={emptyRepoListTitle(t, hasToken, fetchFailed)}
        emptySubtitle={emptyRepoListSubtitle(
          t,
          hasToken,
          fetchFailed,
          fetchFailedStatusCode,
        )}
      />

      {selected.size > 0 && (
        <Box
          sx={{
            px: "20px",
            py: "12px",
            borderTop: "1px solid var(--border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            flexShrink: 0,
          }}
        >
          <Box sx={sectionLabelSx}>{t("projects.modal.frequency_label")}</Box>
          <ScanFrequencyPicker
            value={scanFrequency}
            onChange={setScanFrequency}
            disabled={importing}
          />
        </Box>
      )}
    </AppModal>
  );
};
