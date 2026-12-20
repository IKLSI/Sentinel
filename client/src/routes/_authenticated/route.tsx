import { createFileRoute, Navigate, redirect } from "@tanstack/react-router";
import { evaluateAuthGuard } from "@/components/features/Auth/routeGuards";
import { AppLayout } from "@/components/layout/AppLayout";
import { FullScreenLoader } from "@/components/ui/common/feedback/FullScreenLoader";
import { useRealtimeSync } from "@/domains/realtime/hooks";
import { useAuth } from "@/hooks/useAuth";

const RouteComponent = () => {
  const { isAuthenticated, loading } = useAuth();
  useRealtimeSync();
  const result = evaluateAuthGuard({ isAuthenticated, loading });
  if (result.status === "loading") return <FullScreenLoader />;
  if (result.status === "redirect") return <Navigate to={result.to} replace />;
  return <AppLayout />;
};

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: ({ context }) => {
    const result = evaluateAuthGuard(context.auth);
    if (result.status === "redirect") throw redirect({ to: result.to });
  },
  component: RouteComponent,
});
