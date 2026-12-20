import { z } from "zod";
import type { CommentAttachment } from "@/components/ui/common/AttachmentChip";
import { NO_VALUE } from "@/constants/display";
import {
  PRIORITY_LABEL_KEYS,
  STATUS_LABEL_KEYS,
  TYPE_LABEL_KEYS,
} from "@/constants/tickets";
import type { Translate } from "@/contexts/I18nContext";
import type { TicketHistory } from "@/domains/tickets/types";
import { type Language, TicketHistoryKind } from "@/enums";
import { HISTORY_TONES } from "@/features/tickets/pages/TicketDetailPage/constants";
import { formatRelativeToNow, formatShortDay } from "@/formatters/date";

export const commentContentSchema = z.string().trim().min(1);

const ATTACHMENT_SEPARATOR = "<!-- attachments -->";
const IMAGE_LINK_PATTERN = /^!\[(.+?)\]\((.+?)\)$/;
const FILE_LINK_PATTERN = /^\[(.+?)\]\((.+?)\)$/;
const SEPARATOR_PREFIX = "\n\n";

export function parseCommentContent(content: string): {
  text: string;
  attachments: CommentAttachment[];
} {
  const index = content.indexOf(ATTACHMENT_SEPARATOR);
  if (index === -1) return { text: content, attachments: [] };

  const rawText = content.slice(0, index);
  const text = rawText.endsWith(SEPARATOR_PREFIX)
    ? rawText.slice(0, -SEPARATOR_PREFIX.length)
    : rawText.trimEnd();

  const attachments = content
    .slice(index + ATTACHMENT_SEPARATOR.length)
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const image = line.match(IMAGE_LINK_PATTERN);
      if (image) return { fileName: image[1], url: image[2], isImage: true };
      const file = line.match(FILE_LINK_PATTERN);
      if (file) return { fileName: file[1], url: file[2], isImage: false };
      return null;
    })
    .filter((a): a is CommentAttachment => a !== null);

  return { text, attachments };
}

export function buildCommentContent(
  text: string,
  attachments: CommentAttachment[],
): string {
  if (attachments.length === 0) return text;
  const links = attachments
    .map((a) =>
      a.isImage ? `![${a.fileName}](${a.url})` : `[${a.fileName}](${a.url})`,
    )
    .join("\n");
  const block = `${ATTACHMENT_SEPARATOR}\n${links}`;
  return text ? `${text}${SEPARATOR_PREFIX}${block}` : block;
}

const RELATIVE_DATE_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

export const formatHistoryDate = (iso: string, culture: Language) =>
  Date.now() - new Date(iso).getTime() < RELATIVE_DATE_WINDOW_MS
    ? formatRelativeToNow(iso, culture)
    : formatShortDay(iso, culture);

const labelOf = <TValue extends string>(
  value: TValue | null,
  labelKeys: Record<TValue, string>,
  t: Translate,
) => (value ? t(labelKeys[value]) : NO_VALUE);

export function historyPresentation(entry: TicketHistory, t: Translate) {
  switch (entry.kind) {
    case TicketHistoryKind.Created:
      return {
        tone: HISTORY_TONES.created,
        message: t("tickets.detail.history_created"),
      };
    case TicketHistoryKind.StatusChanged:
      return {
        tone: HISTORY_TONES.status,
        message: t("tickets.detail.history_status_change", {
          from: labelOf(entry.fromStatus, STATUS_LABEL_KEYS, t),
          to: labelOf(entry.toStatus, STATUS_LABEL_KEYS, t),
        }),
      };
    case TicketHistoryKind.Assigned:
      return {
        tone: HISTORY_TONES.assign,
        message: t("tickets.detail.history_assigned", {
          name: entry.assigneeName ?? t("tickets.detail.unknown_user"),
        }),
      };
    case TicketHistoryKind.Unassigned:
      return {
        tone: HISTORY_TONES.assign,
        message: t("tickets.detail.history_assigned", {
          name: t("tickets.detail.unassigned"),
        }),
      };
    case TicketHistoryKind.PriorityChanged:
      return {
        tone: HISTORY_TONES.priority,
        message: t("tickets.detail.history_priority_change", {
          from: labelOf(entry.fromPriority, PRIORITY_LABEL_KEYS, t),
          to: labelOf(entry.toPriority, PRIORITY_LABEL_KEYS, t),
        }),
      };
    case TicketHistoryKind.TypeChanged:
      return {
        tone: HISTORY_TONES.default,
        message: t("tickets.detail.history_type_change", {
          from: labelOf(entry.fromType, TYPE_LABEL_KEYS, t),
          to: labelOf(entry.toType, TYPE_LABEL_KEYS, t),
        }),
      };
    case TicketHistoryKind.FieldChanged:
      return {
        tone: HISTORY_TONES.default,
        message:
          entry.oldValue || entry.newValue
            ? `${entry.field} ${entry.oldValue ?? NO_VALUE} → ${entry.newValue ?? NO_VALUE}`
            : t("tickets.detail.history_field_updated", { field: entry.field }),
      };
  }
}
