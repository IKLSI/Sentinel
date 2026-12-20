import type { CreatedApiKey } from "@/domains/apiKeys/types";

export interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: (created: CreatedApiKey) => void;
}
