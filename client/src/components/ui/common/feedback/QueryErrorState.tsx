import SearchOffOutlined from "@mui/icons-material/SearchOffOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { Link } from "@tanstack/react-router";
import type React from "react";
import { EmptyState } from "@/components/ui/common/feedback/EmptyState";
import { LoadErrorState } from "@/components/ui/common/feedback/LoadErrorState";
import { isNotFoundError } from "@/helpers/apiError";

interface NotFoundContent {
  title: string;
  subtitle: string;
  backTo: string;
  backLabel: string;
}

interface Props {
  error: unknown;
  onRetry: () => void;
  retrying: boolean;
  notFound: NotFoundContent;
}

export const QueryErrorState: React.FC<Props> = ({
  error,
  onRetry,
  retrying,
  notFound,
}) => {
  if (!isNotFoundError(error))
    return <LoadErrorState onRetry={onRetry} retrying={retrying} />;

  return (
    <Box
      sx={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <EmptyState
        icon={SearchOffOutlined}
        title={notFound.title}
        subtitle={notFound.subtitle}
        action={
          <Button
            component={Link}
            to={notFound.backTo}
            variant="contained"
            size="small"
          >
            {notFound.backLabel}
          </Button>
        }
      />
    </Box>
  );
};
