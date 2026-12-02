const waypoints = 'roygbv';

const getDistance = (src: string, dst: string): number => {
    const srcIdx = waypoints.indexOf(src);
    const dstIdx = waypoints.indexOf(dst);
    const diff = dstIdx - srcIdx;
    return diff > 0 ? diff : (waypoints.length + diff);
}

function parse(input: string): string[] {
    return input.split("\n")[0].split('')
}

export function solvePart1(input: string): number {
    let pointer: string = 'r';
    let distance: number = 0;

    for (let i of parse(input)) {
        distance += getDistance(pointer, i);
        pointer = i;
    }

    return distance;
}

export function solvePart2(input: string): number {
    const cmds = parse(input);
    const distanceFromR = (x: string) => getDistance('r', x)

    cmds.sort((a, b) => distanceFromR(b) - distanceFromR(a));

    return solvePart1(cmds.join(''))
}
