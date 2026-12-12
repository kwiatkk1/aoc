import { Board, BoardNode, Direction } from "../../../utils/board";
import { progressLogger } from "../../../utils/debug";
import chalk from "chalk";

type Node = {
  isWall: boolean;
  isPath: boolean;
  colour: number;
  connects: Record<Direction, boolean> | null;
};

function parse(input: string) {
  return Board.from<Node>(input, ({ char }) => ({
    isWall: char === "#",
    isPath: char !== "#",
    colour: 0,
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
      if (node.connects.U && node.connects.D)
        return chalk.ansi(node.colour)("│");
      if (node.connects.R && node.connects.L)
        return chalk.ansi(node.colour)("─");
      if (node.connects.U && node.connects.L)
        return chalk.ansi(node.colour)("┘");
      if (node.connects.U && node.connects.R)
        return chalk.ansi(node.colour)("└");
      if (node.connects.D && node.connects.R)
        return chalk.ansi(node.colour)("┌");
      if (node.connects.D && node.connects.L)
        return chalk.ansi(node.colour)("┐");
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
        mod += firstLevelCheck(node);
      }
    });
  }
  return board;
}

const rev = (dir: Direction) => {
  if (dir === "U") return "D";
  if (dir === "D") return "U";
  if (dir === "R") return "L";
  return "R";
};

const isConnectFrom = (
  node: BoardNode<Node> | undefined,
  dir: Direction
): boolean => {
  return Boolean(node?.links[dir]?.node.value.connects?.[rev(dir)]);
};

const isBlockedFrom = (node: BoardNode<Node>, dir: Direction): boolean => {
  return Boolean(
    !node.links[dir] ||
      node.links[dir]?.node.value.isWall ||
      (node.links[dir]?.node.value.connects &&
        !node.links[dir]?.node.value.connects?.[rev(dir)])
  );
};

const isNotConnected = (node?: BoardNode<Node>): boolean => {
  return !Boolean(node?.value.connects);
};

const setConnector = (node: BoardNode<Node>, str: string) => {
  const c = { U: false, D: false, R: false, L: false };
  str.split("").forEach((d) => (c[d as Direction] = true));
  node.value.connects = c;
  return 1;
};

function firstLevelCheck(node: BoardNode<Node>) {
  // -
  if (
    (isConnectFrom(node, "L") && isConnectFrom(node, "R")) ||
    (isBlockedFrom(node, "U") && isBlockedFrom(node, "D"))
  ) {
    return setConnector(node, "LR");
  }
  // |
  if (
    (isConnectFrom(node, "U") && isConnectFrom(node, "D")) ||
    (isBlockedFrom(node, "R") && isBlockedFrom(node, "L"))
  ) {
    return setConnector(node, "UD");
  }
  // L
  if (
    (isConnectFrom(node, "U") && isConnectFrom(node, "R")) ||
    (isBlockedFrom(node, "D") && isBlockedFrom(node, "L"))
  ) {
    return setConnector(node, "UR");
  }
  // J
  if (
    (isConnectFrom(node, "U") && isConnectFrom(node, "L")) ||
    (isBlockedFrom(node, "D") && isBlockedFrom(node, "R"))
  ) {
    return setConnector(node, "UL");
  }
  // 7
  if (
    (isConnectFrom(node, "D") && isConnectFrom(node, "L")) ||
    (isBlockedFrom(node, "U") && isBlockedFrom(node, "R"))
  ) {
    return setConnector(node, "DL");
  }
  // F
  if (
    (isConnectFrom(node, "D") && isConnectFrom(node, "R")) ||
    (isBlockedFrom(node, "U") && isBlockedFrom(node, "L"))
  ) {
    return setConnector(node, "DR");
  }

  return 0;
}

function deduce2(board: Board<Node>): Board<Node> {
  let mod = 1;
  while (mod) {
    mod = board.nodesList.map((node) => {
      if (node.value.isWall || node.value.connects) return 0;
      if (firstLevelCheck(node)) return 1;

      const nr = node.links.R?.node;
      const nl = node.links.L?.node;
      const nu = node.links.U?.node;
      const nd = node.links.D?.node;

      const ur = nr?.links.U?.node;
      const ul = nl?.links.U?.node;
      const dr = nr?.links.D?.node;
      const dl = nl?.links.D?.node;

      //  ul  nu  ur
      //  nl  x   nr
      //  dl  nd  dr

      //┌x
      //└.
      if (
        isConnectFrom(node, "L") &&
        isConnectFrom(nd, "L") &&
        isNotConnected(nd) &&
        nd &&
        nl?.value.colour === dl?.value.colour
      ) {
        if (isBlockedFrom(node, "U")) return setConnector(node, "LR");
        if (isBlockedFrom(node, "R")) return setConnector(node, "LU");
        if (isBlockedFrom(nd, "D")) return setConnector(nd, "LR");
        if (isBlockedFrom(nd, "R")) return setConnector(nd, "LD");
      }

      //x┐
      //.┘
      if (
        isConnectFrom(node, "R") &&
        isConnectFrom(nd, "R") &&
        isNotConnected(nd) &&
        nd &&
        nr?.value.colour === dr?.value.colour
      ) {
        if (isBlockedFrom(node, "U")) return setConnector(node, "LR");
        if (isBlockedFrom(node, "L")) return setConnector(node, "RU");
        if (isBlockedFrom(nd, "D")) return setConnector(nd, "LR");
        if (isBlockedFrom(nd, "L")) return setConnector(nd, "RD");
      }

      //┌┐
      //x.
      if (
        isConnectFrom(node, "U") &&
        isConnectFrom(nr, "U") &&
        isNotConnected(nr) &&
        nr &&
        nu?.value.colour === ur?.value.colour
      ) {
        if (isBlockedFrom(node, "L")) return setConnector(node, "UD");
        if (isBlockedFrom(node, "D")) return setConnector(node, "LU");
        if (isBlockedFrom(nr, "R")) return setConnector(nr, "UD");
        if (isBlockedFrom(nr, "D")) return setConnector(nr, "UR");
      }

      //x.
      //└┘
      if (
        isConnectFrom(node, "D") &&
        isConnectFrom(nr, "D") &&
        isNotConnected(nr) &&
        nr &&
        nd?.value.colour === dr?.value.colour
      ) {
        if (isBlockedFrom(node, "L")) return setConnector(node, "UD");
        if (isBlockedFrom(node, "U")) return setConnector(node, "LD");
        if (isBlockedFrom(nr, "R")) return setConnector(nr, "UD");
        if (isBlockedFrom(nr, "U")) return setConnector(nr, "DR");
      }

      // ─x.─
      if (
        isConnectFrom(node, "L") &&
        isConnectFrom(nr, "R") &&
        isNotConnected(nr) &&
        nr &&
        nl?.value.colour === nr.links.R?.node.value.colour
      ) {
        if (isBlockedFrom(node, "D")) return setConnector(node, "LU");
        if (isBlockedFrom(node, "U")) return setConnector(node, "LD");
        if (isBlockedFrom(nr, "D")) return setConnector(nr, "RU");
        if (isBlockedFrom(nr, "U")) return setConnector(nr, "RD");
      }

      // // |
      // // x
      // // .
      // // |
      if (
        isConnectFrom(node, "U") &&
        isConnectFrom(nd, "D") &&
        isNotConnected(nd) &&
        nd &&
        nu?.value.colour === nd.links.D?.node.value.colour
      ) {
        if (isBlockedFrom(node, "L")) return setConnector(node, "UR");
        if (isBlockedFrom(node, "R")) return setConnector(node, "UL");
        if (isBlockedFrom(nd, "L")) return setConnector(nd, "DR");
        if (isBlockedFrom(nd, "R")) return setConnector(nd, "DL");
      }

      // ┌─┐
      // └x.
      if (
        isConnectFrom(node, "L") &&
        isConnectFrom(nr, "U") &&
        isNotConnected(nr) &&
        nr &&
        nl?.value.colour === ur?.value.colour
      ) {
        if (isBlockedFrom(node, "U")) return setConnector(node, "LD");
        if (isBlockedFrom(node, "D")) return setConnector(node, "LU");
        if (isBlockedFrom(nr, "R")) return setConnector(nr, "UD");
        if (isBlockedFrom(nr, "D")) return setConnector(nr, "UR");
      }

      // ┌─┐
      // .x┘
      if (
        isConnectFrom(node, "R") &&
        isConnectFrom(nl, "U") &&
        isNotConnected(nl) &&
        nl &&
        nr?.value.colour === ul?.value.colour
      ) {
        if (isBlockedFrom(node, "U")) return setConnector(node, "RD");
        if (isBlockedFrom(node, "D")) return setConnector(node, "RU");
        if (isBlockedFrom(nl, "L")) return setConnector(nl, "UD");
        if (isBlockedFrom(nl, "D")) return setConnector(nl, "UL");
      }

      // .x┐
      // └─┘
      if (
        isConnectFrom(node, "R") &&
        isConnectFrom(nl, "D") &&
        isNotConnected(nl) &&
        nl &&
        nr?.value.colour === dl?.value.colour
      ) {
        if (isBlockedFrom(node, "U")) return setConnector(node, "RD");
        if (isBlockedFrom(node, "D")) return setConnector(node, "RU");
        if (isBlockedFrom(nl, "L")) return setConnector(nl, "UD");
        if (isBlockedFrom(nl, "U")) return setConnector(nl, "DL");
      }

      // ┌x.
      // └─┘
      if (
        isConnectFrom(node, "L") &&
        isConnectFrom(nr, "D") &&
        isNotConnected(nr) &&
        nr &&
        nl?.value.colour === dr?.value.colour
      ) {
        if (isBlockedFrom(node, "U")) return setConnector(node, "LD");
        if (isBlockedFrom(node, "D")) return setConnector(node, "LU");
        if (isBlockedFrom(nr, "R")) return setConnector(nr, "UD");
        if (isBlockedFrom(nr, "U")) return setConnector(nr, "DR");
      }

      // ┌.
      //  x
      //  │
      if (
        isConnectFrom(node, "D") &&
        isConnectFrom(nu, "L") &&
        isNotConnected(nu) &&
        nu &&
        ul?.value.colour === nd?.value.colour
      ) {
        if (isBlockedFrom(node, "R")) return setConnector(node, "DL");
        if (isBlockedFrom(node, "L")) return setConnector(node, "DR");
        if (isBlockedFrom(nu, "R")) return setConnector(nu, "LU");
        if (isBlockedFrom(nu, "U")) return setConnector(nu, "RL");
      }

      //  .┐
      //  x
      //  │
      if (
        isConnectFrom(node, "D") &&
        isConnectFrom(nu, "R") &&
        isNotConnected(nu) &&
        nu &&
        ur?.value.colour === nd?.value.colour
      ) {
        if (isBlockedFrom(node, "R")) return setConnector(node, "DL");
        if (isBlockedFrom(node, "L")) return setConnector(node, "DR");
        if (isBlockedFrom(nu, "L")) return setConnector(nu, "UR");
        if (isBlockedFrom(nu, "U")) return setConnector(nu, "RL");
      }

      //  ┌
      //  x
      //  .┘
      if (
        isConnectFrom(node, "U") &&
        isConnectFrom(nd, "R") &&
        isNotConnected(nd) &&
        nd &&
        nu?.value.colour === dr?.value.colour
      ) {
        if (isBlockedFrom(node, "R")) return setConnector(node, "UL");
        if (isBlockedFrom(node, "L")) return setConnector(node, "UR");
        if (isBlockedFrom(nd, "L")) return setConnector(nd, "DR");
        if (isBlockedFrom(nd, "D")) return setConnector(nd, "RL");
      }

      //  ┌
      //  x
      // └.
      if (
        isConnectFrom(node, "U") &&
        isConnectFrom(nd, "L") &&
        isNotConnected(nd) &&
        nd &&
        nu?.value.colour === dl?.value.colour
      ) {
        if (isBlockedFrom(node, "R")) return setConnector(node, "UL");
        if (isBlockedFrom(node, "L")) return setConnector(node, "UR");
        if (isBlockedFrom(nd, "R")) return setConnector(nd, "DL");
        if (isBlockedFrom(nd, "D")) return setConnector(nd, "RL");
      }

      return 0;
    }).reduce((sum, it) => sum + it, 0);

    colour(board);
  }
  return board;
}

export function solvePart1(input: string) {
  const board = parse(input);
  deduce(board);
  return score(board);
}

function colour(board: Board<Node>) {
  const groups = board
    .filter((it) => !!it.value.connects)
    .reduce((groups: Array<Set<BoardNode<Node>>>, it) => {
      if (!groups.some((g) => g.has(it))) {
        const group = new Set<BoardNode<Node>>();
        let toAdd = [it];

        while (toAdd.length) {
          const n = toAdd.pop()!;
          group.add(n);

          const nc = [
            n.value.connects?.U && n.links.U!.node,
            n.value.connects?.D && n.links.D!.node,
            n.value.connects?.L && n.links.L!.node,
            n.value.connects?.R && n.links.R!.node,
          ].flatMap((it) => (it ? [it] : []));
          nc.forEach((n) => (!group.has(n) ? toAdd.push(n) : null));
        }

        groups.push(group);
      }
      return groups;
    }, []);

  groups.forEach((g, i) => {
    g.forEach((n) => {
      n.value.colour = i;
    });
  });
}

export function solvePart2(input: string): number {
  const board = parse(input);
  deduce(board);
  colour(board);
  deduce2(board);
  // print(board);

  return score(board);
}