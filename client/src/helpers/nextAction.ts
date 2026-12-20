import type { NextAction } from "@/domains/dashboard/types";
import type { Translate } from "@/types/i18n";

export const nextActionLabel = (t: Translate, action: NextAction) => {
  if (action.kind === "UpdateDependency" && !action.version)
    return t("dashboard.next_action.UpdateDependency_without_version", {
      target: action.target ?? "",
    });

  return t(`dashboard.next_action.${action.kind}`, {
    target: action.target ?? "",
    version: action.version ?? "",
    reference: action.ticketReference ?? "",
  });
};
