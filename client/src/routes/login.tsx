import { createFileRoute, redirect } from "@tanstack/react-router";
import { PostLoginRedirect } from "@/components/features/Auth/PostLoginRedirect";
import { evaluateGuestGuard } from "@/components/features/Auth/routeGuards";
import { SessionPending } from "@/components/features/Auth/SessionPending";
import { LoginPage } from "@/components/routes/External/Login";
import { useAuth } from "@/hooks/useAuth";

const RouteComponent = () => {
  const { isAuthenticated, loading } = useAuth();
  const result = evaluateGuestGuard({ isAuthenticated, loading });
  if (result.status === "loading") return <SessionPending />;
  if (result.status === "redirect") return <PostLoginRedirect />;
  return <LoginPage />;
};

export const Route = createFileRoute("/login")({
  beforeLoad: ({ context }) => {
    const result = evaluateGuestGuard(context.auth);
    if (result.status === "redirect") throw redirect({ to: result.to });
  },
  component: RouteComponent,
});
