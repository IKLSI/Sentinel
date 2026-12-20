import type React from "react";

export interface Props {
  iconBackground: string;
  iconBorder?: string;
  icon: React.ReactNode;
  name: string;
  isConnected: boolean;
  connectedLabel: string;
  helpInstructions: string;
  helpScopes: string[];
  placeholder: string;
  tokenLabel?: string;
  token: string;
  onTokenChange: (value: string) => void;
  onConnect: () => void;
  connecting: boolean;
  tokenHint?: string | null;
  onDisconnect: () => void;
  disconnecting: boolean;
  children?: React.ReactNode;
}
