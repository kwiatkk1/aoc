type Limit = { id: ">" | "<"; limit: number };
type Range = { lo: number; hi: number };
type Instruction = {
  val: number;
  acc: -1 | 1;
  lim: Limit | null;
};

function parse(input: string): Instruction[] {
  return input.split("\n").map((line) => {
    const [right, cond] = line.split(" = ")[1]!.split(" if ");
    const [n1, n2, n3] = right.split(" ");
    const val = Number(n1 === "acc" ? n3 : n1);
    const acc = n1 === "acc" ? 1 : n2 === "-" ? -1 : 1;
    const lim: Limit | null = cond
      ? cond.includes(">")
        ? { id: ">", limit: Number(cond.split(" ")[2]) }
        : { id: "<", limit: Number(cond.split(" ")[2]) }
      : null;

    return { val, acc, lim };
  });
}

function execute(prev: number, { lim, acc, val }: Instruction): number {
  if (lim && lim.id === ">" && prev <= lim.limit) return prev;
  if (lim && lim.id === "<" && prev >= lim.limit) return prev;
  return prev * acc + val;
}

function reverse({ lo, hi }: Range, ins: Instruction): Range {
  if (ins.acc > 0) {
    lo -= ins.val;
    hi -= ins.val;
  } else {
    [lo, hi] = [-hi, -lo];
    lo += ins.val;
    hi += ins.val;
  }

  return { lo, hi };
}

function unexecute(ranges: Range[], ins: Instruction): Range[] {
  if (!ins.lim) {
    return ranges.map((range) => reverse(range, ins));
  }

  let affected: Range[] = [];
  let unchanged: Range[] = [];
  const { limit } = ins.lim!;

  if (ins.lim.id === ">") {
    // split
    ranges.forEach((range) => {
      if (range.hi < limit) {
        unchanged.push(range);
      } else if (range.lo <= limit) {
        unchanged.push({ lo: range.lo, hi: limit });
      }
      affected.push(range);
    });

    affected = affected
      .map((range) => reverse(range, ins))
      .flatMap((range) => {
        const { lo, hi } = range;
        if (hi < limit) return [];
        if (lo > limit) return [range];
        return { lo: Math.max(limit + 1, lo), hi };
      });
  } else if (ins.lim.id === "<") {
    // split
    ranges.forEach((range) => {
      if (range.lo > limit) unchanged.push({ ...range });
      else if (range.hi >= limit) unchanged.push({ lo: limit, hi: range.hi });

      affected.push({ ...range });
    });

    affected = affected
      .map((range) => reverse(range, ins))
      .flatMap((range) => {
        const { lo, hi } = range;
        if (hi < limit) return [range];
        if (lo > limit) return [];
        return { lo, hi: Math.min(limit - 1, hi) };
      });
  }

  // merge
  if (affected.length || unchanged.length) {
    const all = [...affected, ...unchanged].sort((a, b) => a.lo - b.lo);
    const merged: Range[] = [];

    let tmp = { lo: all[0].lo, hi: all[0].hi };
    for (let i = 1; i < all.length; i++) {
      const range = all[i];
      if (range.lo > tmp.hi + 1) {
        merged.push(tmp);
        tmp = { ...range };
      } else if (range.hi > tmp.hi) {
        tmp.hi = range.hi;
      }
    }
    merged.push(tmp);
    return merged;
  }
  return [];
}

export function solvePart1(input: string): number {
  const acc = 2026;
  return parse(input).reduce(execute, acc);
}

export function solvePart2(input: string): number {
  const acc = 2026;
  const ranges = parse(input)
    .reverse()
    .reduce(unexecute, [{ lo: acc, hi: acc }]);

  return ranges.reduce((sum, { lo, hi }) => sum + hi - lo + 1, 0);
}
