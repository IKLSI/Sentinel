import { type ErrorComponentProps, useRouter } from "@tanstack/react-router";
import type React from "react";
import { ErrorPage } from "@/components/routes/Error";

export const RouteErrorPage: React.FC<ErrorComponentProps> = ({ reset }) => {
  const router = useRouter();

  const retry = () => {
    reset();
    void router.invalidate();
  };

  return <ErrorPage status={500} onRetry={retry} />;
};
