import type { CreatedApiKey } from "@/domains/apiKeys/types";

export interface Props {
  secretKey: CreatedApiKey | null;
  onClose: () => void;
}
