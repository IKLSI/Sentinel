import { useNavigate } from "@tanstack/react-router";
import type React from "react";
import { useEffect, useState } from "react";
import { postLoginTarget } from "@/components/features/Auth/postLoginTarget";
import { FullScreenLoader } from "@/components/ui/common/feedback/FullScreenLoader";
import { clearExpiredSession } from "@/configs/session";

export const PostLoginRedirect: React.FC = () => {
  const navigate = useNavigate();
  const [target] = useState(postLoginTarget);

  useEffect(() => {
    clearExpiredSession();
    void navigate({ href: target, replace: true });
  }, [navigate, target]);

  return <FullScreenLoader />;
};
