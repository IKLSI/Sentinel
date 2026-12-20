import type { CommentAttachment } from "@/components/ui/common/types";

export interface Props {
  ticketId: string;
  value: string;
  onValueChange: (v: string) => void;
  attachments: CommentAttachment[];
  onAttachmentsChange: (attachments: CommentAttachment[]) => void;
  submitting: boolean;
  onSubmit: (content: string) => void;
  editingCommentId: string | null;
  onCancelEdit: () => void;
}
