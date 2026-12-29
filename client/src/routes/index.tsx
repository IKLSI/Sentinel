import { createFileRoute, Navigate } from "@tanstack/react-router";
import { LandingPage } from "@/components/routes/External/Landing";
import { FullScreenLoader } from "@/components/ui/common/feedback/FullScreenLoader";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";

const RouteComponent = () => {
  const { isAuthenticated, loading, restoreFailed } = useAuth();
  if (loading && !restoreFailed) return <FullScreenLoader />;
  if (isAuthenticated) return <Navigate to={ROUTES.DASHBOARD} replace />;
  return <LandingPage />;
};

export const Route = createFileRoute("/")({
  component: RouteComponent,
});
