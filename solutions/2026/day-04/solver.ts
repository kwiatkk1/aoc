function parse(input: string): string[] {
  return input.split("\n");
}

function toSum(sum: number, n: number) {
  return sum + n;
}

function split(barcode: string, segmentLength: number): string[] {
  const parts = [];
  for (let i = 0; i < barcode.length / segmentLength; i++) {
    parts.push(barcode.slice(i * segmentLength, (i + 1) * segmentLength));
  }
  return parts;
}

function getMinimumInstructions(barcode: string): number {
  for (let n = 1; n < barcode.length; n++) {
    let parts = split(barcode, n);

    let match = true;
    for (let i = 0; i <= n; i++) {
      let chars = parts.map((part) => part[i] || "?");
      let uniq = [...new Set(chars)];

      if (uniq.length > 2 || (uniq.length === 2 && !uniq.includes("?"))) {
        match = false;
        break;
      }
    }

    if (match) {
      return n;
    }
  }

  return barcode.length;
}

export function solvePart1(input: string): number {
  return parse(input).map(getMinimumInstructions).reduce(toSum);
}
export function solvePart2(input: string): number {
  return getMinimumInstructions(parse(input).join(""));
}
