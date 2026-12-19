import type { Translate } from "@/contexts/I18nContext";
import type { NextAction } from "@/domains/dashboard/types";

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
