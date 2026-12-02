function parse(input: string): number[] {
  return input.split("\n").map(Number);
}

const getSorted = (ids: number[]) => {
  const freq = new Map<number, number>();

  for (let id of ids) {
    freq.set(id, (freq.get(id) || 0) + 1);
  }

  return [...freq.entries()]
    .sort(([ida, fa], [idb, fb]) => fa - fb)
    .map(([id]) => id);
};

const toProduct = (acc: number, it: number) => acc * it;

export function solvePart1(input: string): number {
  const ids = parse(input);
  const sorted = getSorted(ids);
  return sorted.slice(-3).reduce(toProduct);
}

export function solvePart2(input: string): number {
  const ids = parse(input);
  const sorted = getSorted(ids);
  return sorted.slice(0, 3).reduce(toProduct);
}
