export type VerdictTotals = {
  halal: number;
  muslimFriendly: number;
  syubhah: number;
  haram: number;
};

export const verdictTotal = (totals: VerdictTotals): number =>
  totals.halal + totals.muslimFriendly + totals.syubhah + totals.haram;

/** Percentage of checked products that are doubtful or haram, rounded. */
export const reviewShare = (totals: VerdictTotals): number => {
  const total = verdictTotal(totals);
  return total === 0 ? 0 : Math.round(((totals.syubhah + totals.haram) / total) * 100);
};
