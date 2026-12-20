import { useNavigate } from "@tanstack/react-router";
import { useEffect, useEffectEvent } from "react";

export function useConsumeSearchFlag(
  flag: string,
  active: boolean | undefined,
  onConsume?: () => void,
) {
  const navigate = useNavigate();

  const consume = useEffectEvent(() => {
    onConsume?.();
    navigate({
      to: ".",
      search: (previous) => ({ ...previous, [flag]: undefined }),
      replace: true,
    });
  });

  useEffect(() => {
    if (active) consume();
  }, [active]);
}
