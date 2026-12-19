import { describe, expect, it, vi } from "vitest";
import { useForm } from "react-hook-form";
import type { ProjectOption } from "@/domains/projects/types";
import type { UserOption } from "@/domains/users/types";
import { TicketPriority, TicketStatus, TicketType } from "@/enums";
import { TicketFormFields } from "@/features/tickets/pages/TicketsPage/components/TicketFormFields";
import type { EditTicketFormValues } from "@/features/tickets/pages/TicketsPage/schemas";
import { render, screen } from "@/tests/test-utils";

vi.mock("@/contexts/I18nContext", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/contexts/I18nContext")>()),
  useT: () => (key: string) => key,
}));

const PROJECT = { id: "project-1", name: "api" } as ProjectOption;
const USER = { id: "user-1", name: "Ada Lovelace" } as UserOption;

const EDIT_VALUES: EditTicketFormValues = {
  title: "Fix login",
  description: "",
  priority: TicketPriority.High,
  type: TicketType.Bug,
  status: TicketStatus.InProgress,
  projectId: PROJECT.id,
  assignedToId: USER.id,
};

interface HarnessProps {
  projects: ProjectOption[];
  users: UserOption[];
  withStatus?: boolean;
}

const Harness = ({ projects, users, withStatus }: HarnessProps) => {
  const { register } = useForm<EditTicketFormValues>({
    defaultValues: EDIT_VALUES,
  });
  return (
    <TicketFormFields
      register={register}
      titleError={undefined}
      projects={projects}
      users={users}
      noProjectLabel="no_project"
      withStatus={withStatus}
    />
  );
};

const select = (label: string) =>
  screen.getByLabelText(label) as HTMLSelectElement;

describe("TicketFormFields", () => {
  it("shows the status select only when requested", () => {
    const { rerender } = render(<Harness projects={[]} users={[]} />);
    expect(screen.queryByLabelText("tickets.list.field_status")).toBeNull();

    rerender(<Harness projects={[]} users={[]} withStatus />);
    expect(select("tickets.list.field_status").value).toBe(
      TicketStatus.InProgress,
    );
  });

  it("keeps the assigned project and user when options load after opening", () => {
    const { rerender } = render(<Harness projects={[]} users={[]} />);

    rerender(<Harness projects={[PROJECT]} users={[USER]} />);

    expect(select("tickets.list.field_project").value).toBe(PROJECT.id);
    expect(select("tickets.list.field_assignee").value).toBe(USER.id);
  });
});
