import Box from "@mui/material/Box";
import { ThemeProvider } from "@mui/material/styles";
import { QueryClientProvider } from "@tanstack/react-query";
import type React from "react";
import { useState } from "react";
import {
  DEMO_LIGHT_VARIABLES,
  demoTheme,
} from "@/components/features/Landing/Demo/theme";
import { ANONYMOUS_VISITOR } from "@/components/routes/External/Landing/_components/DemoScope/constants";
import { createOfflineQueryClient } from "@/components/routes/External/Landing/_components/DemoScope/helpers";
import type { Props } from "@/components/routes/External/Landing/_components/DemoScope/types";
import { AuthContext } from "@/contexts/AuthContext";

export const DemoScope: React.FC<Props> = ({ children }) => {
  const [queryClient] = useState(createOfflineQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider value={ANONYMOUS_VISITOR}>
        <ThemeProvider theme={demoTheme}>
          <Box
            sx={{
              ...DEMO_LIGHT_VARIABLES,
              colorScheme: "light",
              color: "var(--text)",
              fontFamily: "var(--font-ui)",
              textAlign: "left",
            }}
          >
            {children}
          </Box>
        </ThemeProvider>
      </AuthContext.Provider>
    </QueryClientProvider>
  );
};
