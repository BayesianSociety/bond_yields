import "server-only";

export function valuesDiffer(previousValue: number | null, nextValue: number | null) {
  return previousValue !== nextValue;
}
