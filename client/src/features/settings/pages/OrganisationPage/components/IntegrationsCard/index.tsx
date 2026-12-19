import type React from "react";
import { useEffect, useId, useState } from "react";
import { DeleteModal } from "@/components/ui/common/modal/DeleteModal";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Box from "@mui/material/Box";
import { useToast } from "@/hooks/useToast";
import { CardHeader } from "@/components/ui/common/CardHeader";
import { FormTextField } from "@/components/ui/forms/FormTextField";
import { useT } from "@/contexts/I18nContext";
import {
  DEFAULT_GITLAB_BASE_URL,
  EMPTY_INTEGRATION_SETTINGS,
} from "@/domains/settings/constants";
import {
  useConnectGithubMutation,
  useConnectGitlabMutation,
  useDisconnectGithubMutation,
  useDisconnectGitlabMutation,
} from "@/domains/settings/mutations";

type IntegrationName = "GitHub" | "GitLab";
import { useIntegrationSettingsQuery } from "@/domains/settings/queries";
import { CARD_SX } from "@/helpers/cardSx";
import { useApiErrorToast } from "@/hooks/useApiErrorToast";
import { useWarnFirstError } from "@/features/settings/pages/OrganisationPage/hooks";
import { IntegrationRow } from "@/features/settings/pages/OrganisationPage/components/IntegrationsCard/components/IntegrationRow";
import {
  type GithubIntegrationFormValues,
  type GitlabIntegrationFormValues,
  githubIntegrationSchema,
  gitlabIntegrationSchema,
} from "@/features/settings/pages/OrganisationPage/schemas";

export const IntegrationsCard: React.FC = () => {
  const { showToast } = useToast();
  const t = useT();
  const gitlabUrlId = useId();
  const onGithubError = useApiErrorToast("settings.toast.github_error");
  const onGitlabError = useApiErrorToast("settings.toast.gitlab_error");
  const warnFirstError = useWarnFirstError();

  const integrationsQuery = useIntegrationSettingsQuery();
  const integrations = integrationsQuery.data ?? EMPTY_INTEGRATION_SETTINGS;
  const connectGithubMutation = useConnectGithubMutation();
  const connectGitlabMutation = useConnectGitlabMutation();
  const disconnectGithubMutation = useDisconnectGithubMutation();
  const disconnectGitlabMutation = useDisconnectGitlabMutation();
  const onDisconnectError = useApiErrorToast(
    "settings.toast.integration_disconnect_error",
  );
  const [disconnectTarget, setDisconnectTarget] =
    useState<IntegrationName | null>(null);
  const disconnecting =
    disconnectGithubMutation.isPending || disconnectGitlabMutation.isPending;

  const confirmDisconnect = () => {
    if (!disconnectTarget) return;
    const mutation =
      disconnectTarget === "GitHub"
        ? disconnectGithubMutation
        : disconnectGitlabMutation;
    mutation.mutate(
      {},
      {
        onSuccess: () => {
          showToast(
            t("settings.toast.integration_disconnected", {
              name: disconnectTarget,
            }),
            "success",
          );
          setDisconnectTarget(null);
        },
        onError: onDisconnectError,
      },
    );
  };

  const githubForm = useForm<GithubIntegrationFormValues>({
    resolver: zodResolver(githubIntegrationSchema),
    defaultValues: { token: "" },
  });
  const gitlabForm = useForm<GitlabIntegrationFormValues>({
    resolver: zodResolver(gitlabIntegrationSchema),
    defaultValues: { token: "", baseUrl: "" },
  });
  const resetGitlabForm = gitlabForm.reset;

  useEffect(() => {
    if (!integrationsQuery.data) return;
    resetGitlabForm(
      { token: "", baseUrl: integrationsQuery.data.gitlabBaseUrl },
      { keepDirtyValues: true },
    );
  }, [integrationsQuery.data, resetGitlabForm]);

  const handleConnectGithub = githubForm.handleSubmit(({ token }) => {
    connectGithubMutation.mutate(
      { data: { token } },
      {
        onSuccess: () => {
          githubForm.setValue("token", "");
          showToast(t("settings.toast.github_connected"), "success");
        },
        onError: onGithubError,
      },
    );
  }, warnFirstError);

  const handleConnectGitlab = gitlabForm.handleSubmit(({ token, baseUrl }) => {
    connectGitlabMutation.mutate(
      { data: { token, baseUrl: baseUrl || null } },
      {
        onSuccess: () => {
          gitlabForm.setValue("token", "");
          showToast(t("settings.toast.gitlab_connected"), "success");
        },
        onError: onGitlabError,
      },
    );
  }, warnFirstError);

  return (
    <Box sx={CARD_SX}>
      <CardHeader label={t("settings.integrations.title")} display />
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: "1px",
          background: "var(--border)",
        }}
      >
        <IntegrationRow
          iconBackground="var(--brand-github)"
          icon={
            <Box
              component="svg"
              viewBox="0 0 16 16"
              sx={{ width: 20, height: 20, fill: "#fff" }}
            >
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
            </Box>
          }
          name="GitHub"
          isConnected={integrations.hasGithubToken}
          connectedLabel={t("settings.integrations.github_token_set")}
          helpInstructions={t("settings.integrations.github_help_instructions")}
          helpScopes={["repo", "read:org"]}
          placeholder={t("settings.integrations.github_placeholder")}
          token={githubForm.watch("token")}
          onTokenChange={(value) => githubForm.setValue("token", value)}
          onConnect={handleConnectGithub}
          connecting={connectGithubMutation.isPending}
          tokenHint={integrations.githubTokenHint}
          onDisconnect={() => setDisconnectTarget("GitHub")}
          disconnecting={disconnecting}
        />

        <IntegrationRow
          iconBackground="#fff"
          iconBorder="1px solid var(--border)"
          icon={
            <Box
              component="svg"
              viewBox="90 90 200 195"
              sx={{ width: 20, height: 20 }}
            >
              <path
                style={{ fill: "var(--brand-gitlab-2)" }}
                d="M282.83,170.73l-.27-.69-26.14-68.22a6.81,6.81,0,0,0-2.69-3.24,7,7,0,0,0-8,.43,7,7,0,0,0-2.32,3.52l-17.65,54H154.29l-17.65-54A6.86,6.86,0,0,0,134.32,99a7,7,0,0,0-8-.43,6.87,6.87,0,0,0-2.69,3.24L97.44,170l-.26.69a48.54,48.54,0,0,0,16.1,56.1l.09.07.24.17,39.82,29.82,19.7,14.91,12,9.06a8.07,8.07,0,0,0,9.76,0l12-9.06,19.7-14.91,40.06-30,.1-.08A48.56,48.56,0,0,0,282.83,170.73Z"
              />
              <path
                style={{ fill: "var(--brand-gitlab)" }}
                d="M282.83,170.73l-.27-.69a88.3,88.3,0,0,0-35.15,15.8L190,229.25c19.55,14.79,36.57,27.64,36.57,27.64l40.06-30,.1-.08A48.56,48.56,0,0,0,282.83,170.73Z"
              />
              <path
                style={{ fill: "var(--brand-gitlab-3)" }}
                d="M153.43,256.89l19.7,14.91,12,9.06a8.07,8.07,0,0,0,9.76,0l12-9.06,19.7-14.91S209.55,244,190,229.25C170.45,244,153.43,256.89,153.43,256.89Z"
              />
              <path
                style={{ fill: "var(--brand-gitlab)" }}
                d="M132.58,185.84A88.19,88.19,0,0,0,97.44,170l-.26.69a48.54,48.54,0,0,0,16.1,56.1l.09.07.24.17,39.82,29.82s17-12.85,36.57-27.64Z"
              />
            </Box>
          }
          name="GitLab"
          isConnected={integrations.hasGitlabToken}
          connectedLabel={t("settings.integrations.gitlab_token_set")}
          helpInstructions={t("settings.integrations.gitlab_help_instructions")}
          helpScopes={["read_api", "read_repository"]}
          placeholder={t("settings.integrations.gitlab_placeholder")}
          tokenLabel={t("settings.integrations.gitlab_token_label")}
          token={gitlabForm.watch("token")}
          onTokenChange={(value) =>
            gitlabForm.setValue("token", value, { shouldDirty: true })
          }
          onConnect={handleConnectGitlab}
          connecting={connectGitlabMutation.isPending}
          tokenHint={integrations.gitlabTokenHint}
          onDisconnect={() => setDisconnectTarget("GitLab")}
          disconnecting={disconnecting}
        >
          <FormTextField
            id={gitlabUrlId}
            label={t("settings.integrations.gitlab_url_label")}
            type="url"
            placeholder={DEFAULT_GITLAB_BASE_URL}
            value={gitlabForm.watch("baseUrl")}
            onValueChange={(value) =>
              gitlabForm.setValue("baseUrl", value, { shouldDirty: true })
            }
          />
        </IntegrationRow>
      </Box>
      <DeleteModal
        open={disconnectTarget !== null}
        onClose={() => setDisconnectTarget(null)}
        onConfirm={confirmDisconnect}
        loading={disconnecting}
        title={t("settings.integrations.disconnect_title", {
          name: disconnectTarget ?? "",
        })}
        confirmLabel={t("settings.integrations.disconnect")}
      >
        {t("settings.integrations.disconnect_body", {
          name: disconnectTarget ?? "",
        })}
      </DeleteModal>
    </Box>
  );
};
