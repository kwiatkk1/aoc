type Ins = {
  value: number;
  signA: -1 | 1;
  ifAcc: Cond | null;
};

type Cond = { id: "a" | "b"; value: number };

function parse(input: string) {
  return input.split("\n").map<Ins>((line) => {
    const [right, cond] = line.split(" = ")[1]!.split(" if ");
    const [n1, n2, n3] = right.split(" ");
    const value = Number(n1 === "acc" ? n3 : n1);
    const signA = n1 === "acc" ? 1 : n2 === "-" ? -1 : 1;
    const ifAcc: Cond | null = cond
      ? cond.includes(">")
        ? { id: "a", value: Number(cond.split(" ")[2]) }
        : { id: "b", value: Number(cond.split(" ")[2]) }
      : null;

    return {
      value,
      signA,
      ifAcc,
    };
  });
}

function execute(acc: number, ins: Ins): number {
  const { ifAcc, signA, value } = ins;
  if (ifAcc && ifAcc.id === "a" && acc <= ifAcc.value) return acc;
  if (ifAcc && ifAcc.id === "b" && acc >= ifAcc.value) return acc;
  return acc * signA + value;
}

export function solvePart1(input: string): number {
  return parse(input).reduce((acc, ins) => execute(acc, ins), 2026);
}
export function solvePart2(input: string): number {
  return -1
}
