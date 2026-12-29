import Box from "@mui/material/Box";
import type React from "react";
import { FullScreenLoader } from "@/components/ui/common/feedback/FullScreenLoader";
import { LoadErrorState } from "@/components/ui/common/feedback/LoadErrorState";
import { useAuth } from "@/hooks/useAuth";

export const SessionPending: React.FC = () => {
  const { restoreFailed, retryRestore } = useAuth();

  if (!restoreFailed) return <FullScreenLoader />;

  return (
    <Box sx={{ display: "flex", height: "100vh" }}>
      <LoadErrorState onRetry={retryRestore} retrying={false} />
    </Box>
  );
};
