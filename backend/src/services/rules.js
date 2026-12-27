export const BUCKETS = ['0-5', '6-10', '11+'];

export const bucketOf = (runs) => (runs <= 5 ? 0 : runs <= 10 ? 1 : 2);

// Sahi bucket 10, paas wala 3, baaki 0
export function points(pick, runs) {
  const gap = Math.abs(BUCKETS.indexOf(pick) - bucketOf(runs));
  if (gap === 0) return 10;
  if (gap === 1) return 3;
  return 0;
}