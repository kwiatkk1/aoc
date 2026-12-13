import { Board, BoardNode, Direction } from "../../../utils/board";
import Heap from "heap";

const directions = ["U", "D", "L", "R"] as const;

const rev = (dir: Direction): Direction => {
  if (dir === "U") return "D";
  if (dir === "D") return "U";
  if (dir === "R") return "L";
  return "R";
};

type Hall = {
  id: Direction;
  room: BoardNode<Room>;
  links: Array<{ hall: Hall; cost: number }>;
  distance: number;
};

type MundaneNode = {
  isWall: boolean;
};


function walk(halls: Hall[], start: Hall) {
  const minQueue = new Heap<Hall>(
    (a, b) => a.distance - b.distance
  );

  halls.forEach((hall) => (hall.distance = Infinity));
  start.distance = 0;
  minQueue.push(start);

  while (!minQueue.empty()) {
    const current = minQueue.pop()!;

    current.links.forEach((link) => {
      const { cost, hall } = link;

      const distanceViaCurrent = current.distance + cost;

      if (hall.distance > distanceViaCurrent) {
        hall.distance = distanceViaCurrent;
        minQueue.push(hall);
      }
    });
  }
}

class Room {
  public costsMap: Record<number, Record<Direction, Record<Direction, number>>>;

  constructor(
    public id: string,
    public recursiveRaw: string,
    public recursive: Board<Room>,
    public mundane: Board<MundaneNode>
  ) {
    const nodes = {
      U: mundane.get(0, Math.floor(mundane.width / 2)),
      D: mundane.get(mundane.height - 1, Math.floor(mundane.width / 2)),
      L: mundane.get(Math.floor(mundane.height / 2), 0),
      R: mundane.get(Math.floor(mundane.height / 2), mundane.width - 1),
    };

    const connects = {
      U: { U: 0, D: 0, R: 0, L: 0 },
      D: { U: 0, D: 0, R: 0, L: 0 },
      R: { U: 0, D: 0, R: 0, L: 0 },
      L: { U: 0, D: 0, R: 0, L: 0 },
    };

    for (let src of ["U", "D", "L", "R"] as const) {
      mundane.walkFrom(nodes[src]);
      for (let dst of ["U", "D", "L", "R"] as const) {
        connects[src][dst] = nodes[dst].distance;
      }
    }

    this.costsMap = { 0: connects };
  }

  walkCost({
    src,
    dst,
    recursion,
  }: {
    src: Direction;
    dst: Direction;
    recursion: number;
  }): number {
    const { costsMap, recursive } = this;

    if (
      costsMap[recursion] &&
      costsMap[recursion][src] &&
      costsMap[recursion][src].hasOwnProperty(dst)
    ) {
      return costsMap[recursion][src][dst];
    }


    // 92tt9
    // 2929t
    // TTt2T
    // ttt29
    // 99t9t

    //   .      .      .      .      .
    // . 9 .  . 2 .  . t .  . t .  . 9 .
    //   .      .      .      .      .
    //
    //   .      .      .      .      .
    // . 2 .  . 9 .  . 2 .  . 9 .  . t .
    //   .      .      .      .      .
    //
    //   .      .      .      .      .
    // . T .  . T .  . t .  . 2 .  . T .
    //   .      .      .      .      .
    //
    //   .      .      .      .      .
    // . t .  . t .  . t .  . 2 .  . 9 .
    //   .      .      .      .      .
    //
    //   .      .      .      .      .
    // . 9 .  . 9 .  . t .  . 9 .  . t .
    //   .      .      .      .      .

    const halls = recursive.nodesList.flatMap((room): Hall[] => {
      const roomHalls: Hall[] = directions.map((id) => ({
        room,
        id,
        links: [],
        distance: 0,
      }));
      roomHalls.forEach((hall) => {
        const otherHalls = roomHalls.filter((h) => h.id !== hall.id);
        hall.links = otherHalls.map((h) => ({
          hall: h,
          cost: room.value.walkCost({
            src: hall.id,
            dst: h.id,
            recursion: recursion - 1,
          }),
        }));
      });
      return roomHalls;
    });

    halls.forEach((hall) => {
      const sDir = hall.id;
      const dDir = rev(sDir);
      const dRoom = hall.room.links[sDir]?.node;

      if (dRoom) {
        const matchingHall = halls.find(
          (h) => h.room === dRoom && h.id === dDir
        )!;
        hall.links.push({ hall: matchingHall, cost: 1 });
      }
    });

    const startNode = {
      U: recursive.get(0, Math.floor(recursive.width / 2)),
      D: recursive.get(recursive.height - 1, Math.floor(recursive.width / 2)),
      L: recursive.get(Math.floor(recursive.height / 2), 0),
      R: recursive.get(Math.floor(recursive.height / 2), recursive.width - 1),
    };

    const endNodes = {
      U: recursive.filter((n) => !n.links.U),
      D: recursive.filter((n) => !n.links.D),
      L: recursive.filter((n) => !n.links.L),
      R: recursive.filter((n) => !n.links.R),
    };

    walk(halls, halls.find((h) => h.room === startNode[src] && h.id === src)!);

    // min on dst side
    const exits = halls.filter(
      (h) => endNodes[dst].includes(h.room) && h.id === dst
    );
    const minVal = Math.min(...exits.map((h) => h.distance));

    costsMap[recursion] = costsMap[recursion] || {};
    costsMap[recursion][src] = costsMap[recursion][src] || {};
    costsMap[recursion][src][dst] = minVal;

    return minVal;
  }
}

function parse(input: string) {
  const rawRooms = input.split("\n\n\n");
  const unlinked = rawRooms.map((raw) => {
    const [nameLine, recursiveRaw, mundaneRaw] = raw.split("\n\n");
    const name = nameLine.split('"')[1];
    const dummyBoard = new Board<Room>([[]]);
    const mundaneBoard = Board.from<MundaneNode>(
      mundaneRaw,
      ({ char }) => ({ isWall: char === "#" }),
      (node) => !node.value.isWall
    );

    return new Room(name, recursiveRaw, dummyBoard, mundaneBoard);
  });

  const roomsMap = Object.fromEntries(unlinked.map((room) => [room.id, room]));

  unlinked.forEach((room) => {
    room.recursive = Board.from<Room>(
      room.recursiveRaw,
      (id) => roomsMap[id.char]!
    );
  });

  return roomsMap;
}

export function solvePart1(input: string): number {
  return parse(input).T.walkCost({ src: "L", dst: "R", recursion: 9 });
}
