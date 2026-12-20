import type { Ticket } from "@/domains/tickets/types";

type Comment = Ticket["comments"][number];

export interface Props {
  comment: Comment;
  isLast: boolean;
  isOwn: boolean;
  isEditing: boolean;
  onEdit: (id: string, content: string) => void;
  onDelete: (id: string) => void;
}
