function parse(input: string) {
  const map = new Map<number, Set<number>>();

  input.split("\n").forEach((line) => {
    const [src, ...dst] = line.split(/[-,]/).map(Number);

    const srcA = map.get(src) || new Set();
    map.set(src, srcA);
    dst.forEach((it) => srcA.add(it));

    dst.forEach((it) => {
      const srcIt = map.get(it) || new Set();
      map.set(it, srcIt);
      srcIt.add(src);
    });
  });

  return map;
}

export function solvePart1(input: string): number {
  const lights = parse(input);

  while (lights.size > 1) {
    let toDelete: number[] = [];
    for (let [k, v] of lights.entries()) {
      if (v.size < 4) {
        toDelete.push(k);
      }
    }

    for (let k of toDelete) {
      const connected = lights.get(k);
      lights.delete(k);
      [...connected!.values()].forEach((it) => lights.get(it)?.delete(k));
    }
  }

  return lights.keys().next().value;
}

export function solvePart2(input: string): number[] {
  const lights = parse(input);
  const center = solvePart1(input);
  const coords: Map<number, [number, number]> = new Map();
  coords.set(center, [0, 0]);

  const queue = [...lights.get(center)!];
  while (queue.length) {
    const node = queue.shift()!;
    if (coords.has(node)) continue;

    const links = lights.get(node)!;
    const prevs = [...links].filter((it) => coords.has(it));
    const [prev] = prevs;
    const prevLinks = [...lights.get(prev)!].filter((it) => coords.has(it));
    const [x, y] = coords.get(prev)!;

    if (prevs.length === 2) {
      const [a, b] = prevs;
      const third = [...lights.get(a)!].find(
        (it) => lights.get(b)!.has(it) && it !== node
      )!;

      const [ax, ay] = coords.get(a)!;
      const [bx, by] = coords.get(b)!;
      const [tx, ty] = coords.get(third)!;

      if (ax == tx) coords.set(node, [bx, ay]);
      else coords.set(node, [ax, by]);
    } else {
      const xl = [...prevLinks].find(
        (it) => coords.has(it) && coords.get(it)![0] === x - 1
      );
      const xr = [...prevLinks].find(
        (it) => coords.has(it) && coords.get(it)![0] === x + 1
      );
      const yu = [...prevLinks].find(
        (it) => coords.has(it) && coords.get(it)![1] === y - 1
      );
      const yd = [...prevLinks].find(
        (it) => coords.has(it) && coords.get(it)![1] === y + 1
      );

      if (!xl && !xr && !yu && !yd) {
        coords.set(node, [x + 1, y]);
      } else {
        let dx = (xl ? 1 : 0) + (xr ? -1 : 0);
        let dy = (yu ? 1 : 0) + (yd ? -1 : 0);

        if (!dy && !dx) {
          if (xl) dy += 1;
          if (yu) dx += 1;
        }

        coords.set(node, [x + dx, y + dy]);
      }
    }

    links.forEach((it) => {
      if (!coords.has(it)) queue.push(it);
    });
  }

  const e1 = lights.size < 20 ? [11, 20] : [47, 30];
  const e2 = lights.size < 20 ? [10, 22] : [29, 59];
  const e3 = lights.size < 20 ? [12, 20] : [56, 35];
  const s = lights.size < 20 ? 7 : 2026;

  for (let i = 0; true; i++) {
    const p1 = coords.get(1)!;
    const p2 = coords.get(2)!;
    const p3 = coords.get(3)!;

    const dx = e1[0] - p1[0];
    const dy = e1[1] - p1[1];

    if (p2[0] + dx === e2[0] && p2[1] + dy === e2[1] && p3[0] + dx === e3[0] && p3[1] + dy === e3[1]) {
      const [sx, sy] = coords.get(s)!;
      return [sx + dx, sy + dy];
    } else {
      if (i === 0) {
        coords.forEach((it) => it[0] = -it[0]);
      } else if (i === 1) {
        coords.forEach((it) => {
          it[0] = -it[0];
          it[1] = -it[1];
        });
      } else if (i === 2) {
        coords.forEach((it) => it[0] = -it[0]);
      } else {
        break;
      }
    }
  }

  return [];
}
