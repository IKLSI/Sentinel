const PERCENT_FACTOR = 100;
const MIN_DISPLAYED_PERCENT = 1;

export const formatPercent = (value: number) => {
  const percent = Math.round(value * PERCENT_FACTOR);
  return percent < MIN_DISPLAYED_PERCENT && value > 0
    ? `< ${MIN_DISPLAYED_PERCENT} %`
    : `${percent} %`;
};
