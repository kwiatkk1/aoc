import { solve } from "yalps";

type Point = {
  name: string;
  coords?: [number, number];
  rules: Array<
    | { id: "from"; name: string; coords: [number, number] }
    | { id: "btwn"; points: [string, string] }
  >;
};

function parse(input: string) {
  const points: Map<string, Point> = new Map();

  input.split("\n").map((line) => {
    const [name, ...rest] = line.split(" ");
    const point = points.get(name) || { name, rules: [] };

    if (rest.length === 3) {
      const [x, y] = rest[2].split(",").map(Number);
      point.coords = [x, y];
    } else if (rest.length === 4) {
      const [dx, dy] = rest[1].split(",").map(Number);
      point.rules.push({ id: "from", name: rest[3], coords: [dx, dy] });
    } else {
      point.rules.push({ id: "btwn", points: [rest[2], rest[4]] });
    }

    points.set(name, point);
  });

  return points;
}

export function solvePart1(input: string) {
  const points = parse(input);

  const find = (name: string): [number, number] => {
    const p = points.get(name)!;

    if (p.coords) return p.coords;

    for (let rule of p.rules) {
      if (rule.id === "from") {
        const [x, y] = find(rule.name)!;
        const [dx, dy] = rule.coords;
        p.coords = [x + dx, y + dy];
        return p.coords;
      }
      if (rule.id === "btwn") {
        const a = find(rule.points[0])!;
        const b = find(rule.points[1])!;
        const [ax, ay] = a;
        const [bx, by] = b;
        p.coords = [(ax + bx) / 2, (ay + by) / 2];
        return p.coords;
      }
    }

    return [Infinity, Infinity];
  };

  return find("SHOVEL");
}

export function solvePart2(input: string) {
  const rules = parse(input);
  const constraints = new Map();
  const variables = new Map();

  rules.forEach((r) => {
    variables.set(`x_${r.name}`, { dummy: 0 });
    variables.set(`y_${r.name}`, { dummy: 0 });

    r.rules.forEach((r) => {
      if (r.id === "btwn") {
        variables.set(`x_${r.points[0]}`, { dummy: 0 });
        variables.set(`y_${r.points[0]}`, { dummy: 0 });
        variables.set(`x_${r.points[1]}`, { dummy: 0 });
        variables.set(`y_${r.points[1]}`, { dummy: 0 });
      } else if (r.id === "from") {
        variables.set(`x_${r.name}`, { dummy: 0 });
        variables.set(`y_${r.name}`, { dummy: 0 });
      }
    });
  });

  rules.forEach((value, idx) => {
    if (value.coords) {
      constraints.set(`e_x_${idx}`, { equal: value.coords[0] });
      constraints.set(`e_y_${idx}`, { equal: value.coords[1] });

      variables.get(`x_${idx}`)[`e_x_${idx}`] = 1;
      variables.get(`y_${idx}`)[`e_y_${idx}`] = 1;
    }

    for (let i = 0; i < value.rules.length; i++) {
      const rule = value.rules[i];
      if (rule.id === "from") {
        // x = xf + dx -> 1x - 1xf = dx
        constraints.set(`e_x_${idx}_${i}`, { equal: rule.coords[0] });
        variables.get(`x_${idx}`)[`e_x_${idx}_${i}`] = 1;
        variables.get(`x_${rule.name}`)[`e_x_${idx}_${i}`] = -1;

        // y = yf + yx -> 1y - 1yf = dy
        constraints.set(`e_y_${idx}_${i}`, { equal: rule.coords[1] });
        variables.get(`y_${idx}`)[`e_y_${idx}_${i}`] = 1;
        variables.get(`y_${rule.name}`)[`e_y_${idx}_${i}`] = -1;
      } else if (rule.id === "btwn") {
        // x = (xa + xb) / 2 -> 1x - .5xa - .5xb = 0
        constraints.set(`e_x_${idx}_${i}`, { equal: 0 });
        variables.get(`x_${idx}`)[`e_x_${idx}_${i}`] = 1;
        variables.get(`x_${rule.points[0]}`)[`e_x_${idx}_${i}`] = -1 / 2;
        variables.get(`x_${rule.points[1]}`)[`e_x_${idx}_${i}`] = -1 / 2;

        // y = (ya + yb) / 2 -> 1y - .5ya - .5yb = 0
        constraints.set(`e_y_${idx}_${i}`, { equal: 0 });
        variables.get(`y_${idx}`)[`e_y_${idx}_${i}`] = 1;
        variables.get(`y_${rule.points[0]}`)[`e_y_${idx}_${i}`] = -1 / 2;
        variables.get(`y_${rule.points[1]}`)[`e_y_${idx}_${i}`] = -1 / 2;
      }
    }
  });

  return solve({ constraints, variables })
    .variables.filter((it) => it[0].endsWith("_X"))
    .sort()
    .map((it) => it[1]);
}
