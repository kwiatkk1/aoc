function parse(input: string) {
  const [seed, start, length] = input
    .split("\n")
    .map((line) => line.split(": ")[1]);
  return { seed, start: Number(start), length: Number(length) };
}

export function solvePart1(input: string) {
  const { seed, length, start } = parse(input);
  let str = seed;

  for (let i = 0; str.length < start + length; i++) {
    str += str
      .substring(i, 2 * i + 1)
      .split("")
      .reverse()
      .join("");

    if (str.length >= start + length) {
      return str.substring(start - 1, start - 1 + length);
    }
  }
}

// after Step 10:
//     |                                             v 51
// ABCDEacbeDccaedebcaecdebcaaccdebcdeaccdebbedeaccdeACBEDEACCD
//                                                            ^ 60
//          ^ 10
//    ^ 4
export function solvePart2(input: string) {
  let { seed, length, start } = parse(input);
  start += 100000000000000;

  function getPasswordChar(pos: number): string {
    if (pos - 1 < seed.length) return seed[pos - 1];

    let step = 0;
    let charsAdded = 0;

    while (charsAdded < pos - seed.length) {
      step++;
      charsAdded += step;
    }

    const posInStep = pos - seed.length - charsAdded + step;
    const posAbsNew = step + (step - posInStep);

    return getPasswordChar(posAbsNew);
  }

  return Array.from({ length }, (_, i) => getPasswordChar(start + i)).join("");
}
