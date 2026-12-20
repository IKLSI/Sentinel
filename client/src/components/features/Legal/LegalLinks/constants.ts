export const TONES = {
  auth: {
    color: "var(--auth-gray-500)",
    hover: "var(--auth-gray-900)",
    dot: "var(--auth-gray-300)",
    fontSize: "12px",
  },
  app: {
    color: "var(--muted)",
    hover: "var(--text)",
    dot: "var(--border2)",
    fontSize: "10px",
  },
} as const;

export const BASE_SX = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "center",
  gap: "8px",
} as const;
