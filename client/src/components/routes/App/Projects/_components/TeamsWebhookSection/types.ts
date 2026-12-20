export interface Props {
  projectId: string;
  configured: boolean;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled: boolean;
}
