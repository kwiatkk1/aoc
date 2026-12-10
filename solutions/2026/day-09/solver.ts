import { Board, BoardNode, Direction } from "../../../utils/board";
import { progressLogger } from "../../../utils/debug";

type Node = {
  isWall: boolean;
  isPath: boolean;
  connects: Record<Direction, boolean> | null;
};

function parse(input: string) {
  return Board.from<Node>(input, ({ char }) => ({
    isWall: char === "#",
    isPath: char !== "#",
    connects:
      char !== "." && char !== "#"
        ? {
            U: char === "|" || char === "J" || char === "L",
            R: char === "-" || char === "F" || char === "L",
            D: char === "|" || char === "7" || char === "F",
            L: char === "-" || char === "7" || char === "J",
          }
        : null,
  }));
}

function baseScore(node: Node) {
  const { U, D, L, R } = node.connects || {};
  if (U && D) return 2;
  if (L && R) return 3;
  if (R && D) return 5;
  if (L && D) return 7;
  if (R && U) return 11;
  if (L && U) return 13;
  return 0;
}

function score(board: Board<Node>): number {
  return board.nodesList
    .map((n) => {
      const posFactor = 1 + n.row + 1000 * n.col;
      return baseScore(n.value) * posFactor;
    })
    .reduce((sum, it) => sum + it, 0);
}

function print(board: Board<Node>) {
  board.print((node) => {
    if (node.isWall) return " ";
    if (node.connects) {
      if (node.connects.U && node.connects.D) return "│";
      if (node.connects.R && node.connects.L) return "─";
      if (node.connects.U && node.connects.L) return "┘";
      if (node.connects.U && node.connects.R) return "└";
      if (node.connects.D && node.connects.R) return "┌";
      if (node.connects.D && node.connects.L) return "┐";
    }
    return ".";
  });
}

function deduce(board: Board<Node>): Board<Node> {
  let mod = 1;
  while (mod) {
    mod = 0;
    board.nodesList.forEach((node) => {
      if (!node.value.isWall && !node.value.connects) {
        // -
        if (
          (node.links.L?.node.value.connects?.R &&
            node.links.R?.node.value.connects?.L) ||
          ((!node.links.U ||
            node.links.U?.node.value.isWall ||
            (node.links.U?.node.value.connects &&
              !node.links.U?.node.value.connects?.D)) &&
            (!node.links.D ||
              node.links.D?.node.value.isWall ||
              (node.links.D?.node.value.connects &&
                !node.links.D?.node.value.connects?.U)))
        ) {
          node.value.connects = { U: false, D: false, R: true, L: true };
          mod += 1;
        }
        // |
        if (
          (node.links.U?.node.value.connects?.D &&
            node.links.D?.node.value.connects?.U) ||
          ((!node.links.R ||
            node.links.R?.node.value.isWall ||
            (node.links.R?.node.value.connects &&
              !node.links.R?.node.value.connects?.L)) &&
            (!node.links.L ||
              node.links.L?.node.value.isWall ||
              (node.links.L?.node.value.connects &&
                !node.links.L?.node.value.connects?.R)))
        ) {
          node.value.connects = { U: true, D: true, R: false, L: false };
          mod += 1;
        }
        // L
        if (
          (node.links.U?.node.value.connects?.D &&
            node.links.R?.node.value.connects?.L) ||
          ((!node.links.D ||
            node.links.D?.node.value.isWall ||
            (node.links.D?.node.value.connects &&
              !node.links.D?.node.value.connects?.U)) &&
            (!node.links.L ||
              node.links.L?.node.value.isWall ||
              (node.links.L?.node.value.connects &&
                !node.links.L?.node.value.connects?.R)))
        ) {
          node.value.connects = { U: true, D: false, R: true, L: false };
          mod += 1;
        }
        // J
        if (
          (node.links.U?.node.value.connects?.D &&
            node.links.L?.node.value.connects?.R) ||
          ((!node.links.D ||
            node.links.D?.node.value.isWall ||
            (node.links.D?.node.value.connects &&
              !node.links.D?.node.value.connects?.U)) &&
            (!node.links.R ||
              node.links.R?.node.value.isWall ||
              (node.links.R?.node.value.connects &&
                !node.links.R?.node.value.connects?.L)))
        ) {
          node.value.connects = { U: true, D: false, R: false, L: true };
          mod += 1;
        }
        // 7
        if (
          (node.links.D?.node.value.connects?.U &&
            node.links.L?.node.value.connects?.R) ||
          ((!node.links.U ||
            node.links.U?.node.value.isWall ||
            (node.links.U?.node.value.connects &&
              !node.links.U?.node.value.connects?.D)) &&
            (!node.links.R ||
              node.links.R?.node.value.isWall ||
              (node.links.R?.node.value.connects &&
                !node.links.R?.node.value.connects?.L)))
        ) {
          node.value.connects = { U: false, D: true, R: false, L: true };
          mod += 1;
        }
        // F
        if (
          (node.links.D?.node.value.connects?.U &&
            node.links.R?.node.value.connects?.L) ||
          ((!node.links.U ||
            node.links.U?.node.value.isWall ||
            (node.links.U?.node.value.connects &&
              !node.links.U?.node.value.connects?.D)) &&
            (!node.links.L ||
              node.links.L?.node.value.isWall ||
              (node.links.L?.node.value.connects &&
                !node.links.L?.node.value.connects?.R)))
        ) {
          node.value.connects = { U: false, D: true, R: true, L: false };
          mod += 1;
        }
      }
    });
  }
  return board;
}

export function solvePart1(input: string) {
  const board = parse(input);
  deduce(board);
  return score(board);
}

function getNextFrom(
  p0: BoardNode<Node>,
  p1: BoardNode<Node>
): BoardNode<Node> | null {
  if (p0.links.U?.node.row === p1.row && p0.links.U?.node.col === p1.col) {
    if (p0.value.connects?.L) return p0.links.L!.node;
    if (p0.value.connects?.D) return p0.links.D!.node;
    if (p0.value.connects?.R) return p0.links.R!.node;
  }
  if (p0.links.D?.node.row === p1.row && p0.links.D?.node.col === p1.col) {
    if (p0.value.connects?.L) return p0.links.L!.node;
    if (p0.value.connects?.U) return p0.links.U!.node;
    if (p0.value.connects?.R) return p0.links.R!.node;
  }
  if (p0.links.R?.node.row === p1.row && p0.links.R?.node.col === p1.col) {
    if (p0.value.connects?.L) return p0.links.L!.node;
    if (p0.value.connects?.D) return p0.links.D!.node;
    if (p0.value.connects?.U) return p0.links.U!.node;
  }
  if (p0.links.L?.node.row === p1.row && p0.links.L?.node.col === p1.col) {
    if (p0.value.connects?.R) return p0.links.R!.node;
    if (p0.value.connects?.D) return p0.links.D!.node;
    if (p0.value.connects?.U) return p0.links.U!.node;
  }

  return null;
}

// not finished :(
export function solvePart2(input: string): number {
  const board = parse(input);
  deduce(board);
  print(board);

  const pLength = board.filter((n) => n.value.isPath).length;

  let start = board.filter((it) => !!it.value.connects).pop()!;
  let next =
    (start.value.connects?.U && start.links.U!.node) ||
    (start.value.connects?.R && start.links.R!.node) ||
    (start.value.connects?.D && start.links.D!.node) ||
    start.links.L!.node;

  let paths = [[start, next]];
  let found: BoardNode<Node>[] | null = null;

  while (paths.length) {
    const path = paths.pop()!;
    progressLogger.print(`${path.length} ${pLength}`);

    const lastM1 = path[path.length - 2];
    const lastM0 = path[path.length - 1];
    const current = getNextFrom(lastM0, lastM1);

    if (
      current?.row === path[0].row &&
      current?.col === path[0].col &&
      path.length === pLength
    ) {
      found = path;
      break;
    }

    if (!current) {
      // discard path
      continue;
    }

    // loop
    if (
      path
        //.slice(0, -1)
        .find((it) => it.row === current.row && it.col === current.col)
    ) {
      continue;
    }

    // straightforward
    if (current.value.connects) {
      paths.push([...path, current]);

      // guess
    } else {
      const prevAt: Direction =
        lastM0.links.D?.node === current
          ? "U"
          : lastM0.links.U?.node === current
          ? "D"
          : lastM0.links.L?.node === current
          ? "R"
          : "L";
      const directions: Direction[] = (["U", "D", "L", "R"] as const).filter(
        (it) => it !== prevAt
      );

      const nexts = directions
        .filter((dir) => {
          const n = current.links[dir];
          const opposite: Direction =
            dir === "U" ? "D" : dir === "D" ? "U" : dir === "L" ? "R" : "L";

          if (!n) return false;
          if (n.node.value.isWall) return false;
          if (
            n &&
            n.node &&
            n.node.value.connects &&
            !n.node.value.connects[opposite]
          )
            return false;
          return true;
        })
        .map((dir) => {
          const connects = { U: false, L: false, R: false, D: false };
          connects[prevAt] = true;
          // @ts-ignore
          connects[dir] = true;

          const n = new BoardNode<Node>(current.row, current.col, "", {
            isWall: false,
            isPath: true,
            connects,
          });
          n.links = {
            U: current.links.U && { ...current.links.U },
            D: current.links.D && { ...current.links.D },
            L: current.links.L && { ...current.links.L },
            R: current.links.R && { ...current.links.R },
          };

          if (n.links[prevAt]) {
            // @ts-ignore
            n.links[prevAt].node = lastM0;
          }

          return n;
        });

      nexts.forEach((next) => paths.push([...path, next]));
    }
  }

  if (found) {
    console.log("found!", found.length);
    console.log(found.map((it) => `${it.col},${it.row}`).join(" -> "));
  }

  return score(board);
}
