import {
  Board,
  BoardNode,
  Direction,
  directionVectors,
} from "../../../utils/board";
import chalk from "chalk";
import { progressLogger } from "../../../utils/debug";
import Heap from "heap";

const mul = (a: number, b: number) => a * b;
const sum = (a: number, b: number) => a + b;

type Tile = {
  isWall: boolean;
  isRobot: boolean;
  isShelter: boolean;
  distance: number;
};

function parse(input: string) {
  return input.split("\n\n").map((it) =>
    Board.from<Tile>(
      it,
      ({ char }) => {
        return {
          isWall: char === "#",
          isRobot: char === "@",
          isShelter: char === "S",
          distance: Infinity,
        };
      },
      (it) => !it.value.isWall
    )
  );
}

function print(board: Board<Tile>) {
  board.print((node) => {
    if (node.isWall) return "#";
    if (node.isRobot) return chalk.greenBright("@");
    if (node.isShelter) return chalk.redBright("S");
    return ".";
  });
}

function getMinIndividual(board: Board<Tile>) {
  const robots = board.filter((it) => it.value.isRobot);
  const shelters = board.filter((it) => it.value.isShelter);

  return robots
    .map((robot) => {
      board.walkFrom(robot);
      return shelters.map((it) => it.distance);
    })
    .map((sheltersDistances) => Math.min(...sheltersDistances))
    .reduce(sum);
}

function getMinBroadcastLength(board: Board<Tile>) {
  const shelters = board.filter((it) => it.value.isShelter);
  const options: Direction[] = ["U", "R", "L", "D"];

  shelters.forEach((shelter) => {
    board.walkFrom(shelter);
    board.nodesList.forEach((it) => {
      if (isFinite(it.distance)) it.value.distance = it.distance;
    });
  });

  const startPos = board
    .filter((it) => it.value.isRobot)
    .map((it) => ({ col: it.col, row: it.row }));

  const queue = new Heap<{
    pos: Array<{ col: number; row: number }>;
    path: Direction[];
    distance: number;
  }>((a, b) => a.distance + a.path.length - (b.distance + b.path.length));

  const visited = new Set<string>();

  queue.push({
    pos: startPos,
    path: [],
    distance: Math.max(
      ...startPos.map(({ col, row }) => board.get(row, col)!.value.distance)!
    ),
  });

  while (!queue.empty()) {
    const cmd = queue.pop()!;
    const cmdKey = JSON.stringify(cmd.pos);

    progressLogger.print(
      `path length: ${cmd.path.length} | distance: ${cmd.distance}`
    );

    if (cmd.distance === 0) {
      const path = cmd.path.join("");
      // progressLogger.clear();
      // console.log(
      //   `found ${
      //     path.length < 32 ? path : path.substring(0, 29) + "..."
      //   } ${chalk.yellow(cmd.path.length)}`
      // );
      return path.length;
    }

    const next = options.map((dir) => {
      // move
      const newPos = cmd.pos.map((pos) => {
        const n0 = board.get(pos.row, pos.col);
        const n1 =
          n0.links[dir] && !n0.links[dir]?.node.value.isWall
            ? n0.links[dir]!.node
            : n0;

        return { col: n1.col, row: n1.row };
      });

      return {
        pos: newPos,
        path: [...cmd.path, dir],
        distance: Math.max(
          ...newPos.map(({ col, row }) => board.get(row, col)!.value.distance)!
        ),
      };
    });

    next.forEach((cmd) => {
      if (!visited.has(JSON.stringify(cmd.pos))) queue.push(cmd);
    });

    visited.add(cmdKey);
  }

  return -1;
}

export function solvePart1(input: string): number {
  return parse(input).map(getMinIndividual).reduce(mul);
}

export function solvePart2(input: string): number {
  return parse(input).map(getMinBroadcastLength).reduce(mul);
}
