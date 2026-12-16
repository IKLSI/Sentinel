import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ProjectSummary } from "@/domains/projects/types";
import { ProjectSettingsModal } from "@/features/projects/pages/ProjectsPage/components/ProjectSettingsModal";
import { render, screen, waitFor } from "@/tests/test-utils";

const updateSettings = { mutate: vi.fn(), mutateAsync: vi.fn() };
const updateWebhook = { mutate: vi.fn(), mutateAsync: vi.fn() };
const testWebhook = { mutate: vi.fn() };

vi.mock("@/contexts/I18nContext", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/contexts/I18nContext")>()),
  useT: () => (key: string) => key,
}));

vi.mock("@/domains/projects/mutations", () => ({
  useUpdateProjectSettingsMutation: () => ({
    ...updateSettings,
    isPending: false,
  }),
  useUpdateTeamsWebhookMutation: () => ({
    ...updateWebhook,
    isPending: false,
  }),
  useTestTeamsWebhookMutation: () => ({ ...testWebhook, isPending: false }),
}));

vi.mock("@/domains/projects/queries", () => ({
  useProjectRepositoryOptionsQuery: () => ({
    data: undefined,
    isFetching: false,
    isSuccess: false,
  }),
}));

const PROJECT_ID = "11111111-1111-1111-1111-111111111111";
const WEBHOOK_URL = "https://prod.example.logic.azure.com/workflows/abc";

const projectWith = (overrides: Partial<ProjectSummary> = {}) =>
  ({
    id: PROJECT_ID,
    name: "api",
    branch: null,
    rootPath: null,
    scanFrequency: "Weekly",
    teamsWebhookConfigured: false,
    ...overrides,
  }) as ProjectSummary;

const renderModal = (project: ProjectSummary = projectWith()) => {
  const onClose = vi.fn();
  const view = render(
    <ProjectSettingsModal project={project} onClose={onClose} />,
  );
  return { ...view, onClose };
};

const webhookField = () =>
  document.getElementById("project-teams-webhook") as HTMLInputElement;

describe("ProjectSettingsModal — webhook Teams", () => {
  beforeEach(() => {
    updateSettings.mutate.mockReset();
    updateSettings.mutateAsync.mockReset();
    updateWebhook.mutate.mockReset();
    updateWebhook.mutateAsync.mockReset().mockResolvedValue({
      configured: true,
    });
    testWebhook.mutate.mockReset();
  });

  it("ferme sans appel API quand rien n'a changé", async () => {
    const { user, onClose } = renderModal();

    await user.click(screen.getByText("projects.modal.save"));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(updateSettings.mutate).not.toHaveBeenCalled();
    expect(updateWebhook.mutateAsync).not.toHaveBeenCalled();
  });

  it("enregistre uniquement le webhook quand seul ce champ change", async () => {
    const { user, onClose } = renderModal();

    await user.type(webhookField(), WEBHOOK_URL);
    await user.click(screen.getByText("projects.modal.save"));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(updateWebhook.mutateAsync).toHaveBeenCalledWith({
      id: PROJECT_ID,
      data: { url: WEBHOOK_URL },
    });
    expect(updateSettings.mutate).not.toHaveBeenCalled();
  });

  it("refuse une URL qui ne commence pas par https", async () => {
    const { user, onClose } = renderModal();

    await user.type(webhookField(), "http://example.com/hook");
    await user.click(screen.getByText("projects.modal.save"));

    expect(await screen.findByText("projects.teams.url_https")).toBeVisible();
    expect(updateWebhook.mutateAsync).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("masque le test et la suppression quand aucun webhook n'est configuré", () => {
    renderModal();

    expect(screen.queryByText("projects.teams.test")).not.toBeInTheDocument();
    expect(screen.queryByText("projects.teams.remove")).not.toBeInTheDocument();
  });

  it("propose test et suppression quand un webhook est configuré", async () => {
    const { user } = renderModal(projectWith({ teamsWebhookConfigured: true }));

    await user.click(screen.getByText("projects.teams.test"));
    expect(testWebhook.mutate).toHaveBeenCalledWith(
      { id: PROJECT_ID },
      expect.anything(),
    );

    await user.click(screen.getByText("projects.teams.remove"));
    expect(updateWebhook.mutate).toHaveBeenCalledWith(
      { id: PROJECT_ID, data: { url: null } },
      expect.anything(),
    );
  });

  it("n'affiche jamais l'URL enregistrée dans le champ", () => {
    renderModal(projectWith({ teamsWebhookConfigured: true }));

    expect(webhookField().value).toBe("");
    expect(webhookField()).toHaveAttribute("type", "password");
  });
});
