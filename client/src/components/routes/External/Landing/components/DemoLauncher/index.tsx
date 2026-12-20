import type React from "react";
import { lazy, Suspense, useState } from "react";
import {
  DEMO_MODES,
  type DemoMode,
} from "@/components/features/Landing/Demo/constants";
import { DemoPlaceholder } from "@/components/routes/External/Landing/components/DemoLauncher/components/DemoPlaceholder";

const ProductDemo = lazy(() =>
  import(
    "@/components/routes/External/Landing/components/DemoLauncher/components/ProductDemo"
  ).then((m) => ({ default: m.ProductDemo })),
);

export const DemoLauncher: React.FC = () => {
  const [mode, setMode] = useState<DemoMode | null>(null);

  if (!mode) return <DemoPlaceholder onActivate={setMode} />;

  return (
    <Suspense fallback={<DemoPlaceholder />}>
      <ProductDemo openFullscreenOnMount={mode === DEMO_MODES.fullscreen} />
    </Suspense>
  );
};
