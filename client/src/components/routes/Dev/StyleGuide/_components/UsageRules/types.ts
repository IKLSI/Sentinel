export interface UsageRule {
  kind: "do" | "dont";
  textKey: string;
}

export interface Props {
  title: string;
  rules: readonly UsageRule[];
}
