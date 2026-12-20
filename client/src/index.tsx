import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Entrypoint } from "@/Entrypoint";
import { trackKeyboardFocus } from "@/helpers/keyboardFocus";
import "@fontsource-variable/bricolage-grotesque/opsz.css";
import "@fontsource-variable/plus-jakarta-sans";
import "./styles/global.css";

const rootElement = document.getElementById("root");
if (!rootElement) throw new Error("Root element not found");

trackKeyboardFocus();

createRoot(rootElement).render(
  <StrictMode>
    <Entrypoint />
  </StrictMode>,
);
