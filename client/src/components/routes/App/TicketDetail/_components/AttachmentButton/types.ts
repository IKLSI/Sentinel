import type { CommentAttachment } from "@/components/ui/common/types";

export interface Props {
  ticketId: string;
  onUploaded: (attachment: CommentAttachment) => void;
}
