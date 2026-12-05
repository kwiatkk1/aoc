type Cmd = "add" | "bksp" | "*" | "/" | "->" | "oct";
type Fun = (this: Button, state: number) => number;

const ops: Record<Cmd, Fun> = {
  bksp: function (state: number) {
    return Number(state.toString().slice(0, -1));
  },

  "*": function (state: number) {
    return this.args[0] * state;
  },

  "/": function (state: number) {
    return Math.floor(state / this.args[0]);
  },

  oct: function (state: number) {
    return Number(state.toString(8));
  },

  "->": function (state: number) {
    const [src, dst] = this.args.map((it) => it.toString());
    return Number(state.toString().replaceAll(src, dst));
  },

  add: function (state: number) {
    return Number(state.toString() + this.args[0]);
  },
};

class Button {
  cmd: Cmd = "add";
  args: number[] = [];

  constructor(public txt: string) {
    if (txt === "bksp") this.cmd = "bksp";
    else if (txt === "oct") this.cmd = "oct";
    else if (txt.startsWith("*")) this.cmd = "*";
    else if (txt.startsWith("/")) this.cmd = "/";
    else if (txt.includes("->")) this.cmd = "->";

    this.args = [...txt.matchAll(/[0-9]/g)].map((it) => Number(it[0]));
  }

  press(state: number): number {
    return ops[this.cmd].call(this, state);
  }

  static fromWrapper(raw: string) {
    return new Button(raw.slice(1, -1));
  }
}

function parse(input: string): Button[] {
  return input.split(" ").map(Button.fromWrapper);
}

function getNextNumbers(state: number, buttons: Button[]): Set<number> {
  const numbers = new Set<number>();

  buttons.forEach((button) => {
    const newVal = button.press(state);

    if (newVal.toString().length <= 4) numbers.add(newVal);
  });

  return numbers;
}

function toSum(sum: number, num: number) {
  return sum + num;
}

export function solve(input: string, maxPresses: Number = Infinity): number {
  const buttons = parse(input);
  const numbers = new Set<number>([0]);

  for (let presses = 0; presses < maxPresses; presses++) {
    const prevNumbers = new Set(numbers);

    prevNumbers.forEach((number) => {
      getNextNumbers(number, buttons).forEach((n) => numbers.add(n));
    });

    if (numbers.size === prevNumbers.size) break;
  }

  return [...numbers].reduce(toSum, 0);
}

export const solvePart1 = (input: string) => solve(input, 3);
export const solvePart2 = (input: string) => solve(input);
