import Box from "@mui/material/Box";
import type React from "react";
import { AppContent } from "@/components/layout/AppLayout/_components/AppContent";
import { Sidebar } from "@/components/layout/Sidebar";
import { SidebarProvider } from "@/contexts/SidebarContext";

export const AppLayout: React.FC = () => {
  return (
    <SidebarProvider>
      <Box
        sx={{
          display: "flex",
          height: "100vh",
          overflow: "hidden",
          width: "100%",
          bgcolor: "background.default",
        }}
      >
        <Sidebar />
        <AppContent />
      </Box>
    </SidebarProvider>
  );
};
