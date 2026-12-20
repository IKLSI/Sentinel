import type React from "react";

export interface Props {
  id: string;
  title: string;
  description: string;
  children: React.ReactNode;
}
