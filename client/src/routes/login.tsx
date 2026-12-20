import { createFileRoute, Navigate, redirect } from "@tanstack/react-router";
import { evaluateGuestGuard } from "@/components/features/Auth/routeGuards";
import { LoginPage } from "@/components/routes/External/Login";
import { FullScreenLoader } from "@/components/ui/common/feedback/FullScreenLoader";
import { useAuth } from "@/hooks/useAuth";

const RouteComponent = () => {
  const { isAuthenticated, loading } = useAuth();
  const result = evaluateGuestGuard({ isAuthenticated, loading });
  if (result.status === "loading") return <FullScreenLoader />;
  if (result.status === "redirect") return <Navigate to={result.to} replace />;
  return <LoginPage />;
};

export const Route = createFileRoute("/login")({
  beforeLoad: ({ context }) => {
    const result = evaluateGuestGuard(context.auth);
    if (result.status === "redirect") throw redirect({ to: result.to });
  },
  component: RouteComponent,
});
