export function countSquares(input: string, rotate = false): number {
  const board = input
    .split("\n")
    .map((it) => it.split("").map((it) => it === "#"));
  const size = board.length;
  let foundSquares = 0;

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      for (let dx = 1; dx + x < size; dx += 1) {
        for (let dy = 0; !dy || rotate && dy + y < size; dy += 1) {
          if (
            board[y]?.[x] &&
            board[y + dy]?.[x + dx] &&
            board[y + dx]?.[x - dy] &&
            board[y + dy + dx]?.[x + dx - dy]
          ) {
            foundSquares += 1;
          }
        }
      }
    }
  }

  return foundSquares;
}

export function solvePart1(input: string): number {
  return countSquares(input, false);
}

export function solvePart2(input: string): number {
  return countSquares(input, true);
}
