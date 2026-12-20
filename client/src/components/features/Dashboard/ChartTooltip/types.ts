export interface Props {
  active?: boolean;
  label?: string | number;
  payload?: ReadonlyArray<{
    value?: number | string | null;
    dataKey?: string | number;
    color?: string;
  }>;
  labels: Record<string, string>;
  hideZeroValues?: boolean;
}
