const part = Number(Deno.args[0] ?? 1);

const input = Deno.readTextFileSync("input.txt")
    .trim()
    .split("\n")
    .map((row) => row.split(""));

const du = { x: +0, y: -1 } as const;
const dd = { x: +0, y: +1 } as const;
const dl = { x: -1, y: +0 } as const;
const dr = { x: +1, y: +0 } as const;

type Direction =
    | typeof du
    | typeof dd
    | typeof dl
    | typeof dr;

const tv = [du, dd] as const;
const th = [dl, dr] as const;
const tF = [dd, dr] as const;
const t7 = [dd, dl] as const;
const tL = [du, dr] as const;
const tJ = [du, dl] as const;

type Trace =
    | typeof tv
    | typeof th
    | typeof tF
    | typeof t7
    | typeof tL
    | typeof tJ;

type GridItem = Trace[] | [];

const rules = new Map<string, GridItem>([
    ["#", []],
    ["|", [tv]],
    ["-", [th]],
    ["F", [tF]],
    ["7", [t7]],
    ["L", [tL]],
    ["J", [tJ]],
    [".", [tv, th, tF, t7, tL, tJ]],
]);

const grid = input.map((r) => r.map((x) => [...rules.get(x)!]));

function doCalculations(grid: GridItem[][]) {
    const calculations = grid
        .map((r, y) =>
            r.map((_, x) => {
                return { x, y };
            })
        )
        .flat();

    while (calculations.length > 0) {
        const { x, y } = calculations.pop()!;
        const possibilities = maybeGetItem(grid, { x, y });

        if (possibilities === undefined) continue;
        if (possibilities.length <= 1) continue;

        for (const possibility of [...possibilities]) {
            const possible = checkPossible(grid, { x, y }, possibility);

            if (!possible) {
                possibilities.splice(possibilities.indexOf(possibility), 1);
                if (possibilities.length === 0) return false;
                for (const dir of [du, dd, dl, dr]) {
                    const { x: dx, y: dy } = dir;
                    calculations.push({ x: x + dx, y: y + dy });
                }
            }
        }
    }
    
    return true;
}

function checkPossible(
    grid: GridItem[][],
    { x, y }: { x: number; y: number },
    directions: Trace,
): boolean {
    const thisPossible = [du, dd, dl, dr]
        .every((dir) => {
            const { x: dx, y: dy } = dir;

            const shouldConnect = directions.some((con) =>
                (con.x === dx) && (con.y === dy)
            );

            const other = maybeGetItem(grid, { x: x + dx, y: y + dy });
            if (other === undefined) return !shouldConnect;

            const otherConnect = other
                .flat()
                .some((con) => (con.x === -dx) && (con.y === -dy));

            if (shouldConnect && !otherConnect) return false;

            const otherNoConnect = (other.length === 0)
                ? true
                : !other.every((pos) =>
                    pos.some((con) => (con.x === -dx) && (con.y === -dy))
                );

            if (!shouldConnect && !otherNoConnect) return false;

            return true;
        });

    return thisPossible;
}

function maybeGetItem(grid: GridItem[][], { x, y }: { x: number; y: number }) {
    const row = grid[y];
    if (row === undefined) return undefined;
    return row[x];
}

const reverseRules = rules
    .entries()
    .toArray()
    .map((arr) => arr.reverse() as [GridItem, string]);

function gridMap<T, O>(grid: T[][], fn: (el: T) => O): O[][] {
    return grid.map((row) => row.map(fn));
}

function gridCompute(grid: GridItem[][], dots: true): string[][];
function gridCompute(grid: GridItem[][], dots?: false): (string | number)[][];
function gridCompute(
    grid: GridItem[][],
    dots: boolean = false,
): string[][] | (string | number)[][] {
    return gridMap(grid, (el) => {
        if (el.length > 1) return dots ? "." : el.length;
        if (el.length === 0) return "#";
        return reverseRules.find(([v, _]) => v[0] === el[0])![1];
    });
}

function prettyPrint(grid: (string | number)[][]) {
    console.log(grid.map((row) => row.join("")).join("\n"));
}

// part 2 stuff
function collapse(grid: GridItem[][]): GridItem[][] | false {
    const { x, y, n } = lowestEntropy(grid);

    if (n === Infinity) {
        if (checkValid(grid)) return grid;
        return false;
    }

    const states = maybeGetItem(grid, { x, y });
    if (states === undefined) throw "bad";

    for (const state of states) {
        const newGrid = copyGrid(grid);

        newGrid[y][x] = [state];

        doCalculations(newGrid);
        const validNewGrid = collapse(newGrid);

        if (validNewGrid) {
            return validNewGrid;
        }
    }

    return false;
}

function lowestEntropy(
    grid: GridItem[][],
): { x: number; y: number; n: number } {
    return grid.reduce((prevRow, row, y) => {
        const rowMin = row.reduce(
            (prev, { length }, x) => {
                if (length <= 1) return prev;
                if (length < prev.n) return { x, y, n: length };
                return prev;
            },
            prevRow
        );
        return rowMin.n < prevRow.n ? rowMin : prevRow;
    }, { x: -1, y: -1, n: Infinity });
}

function copyGrid(grid: GridItem[][]): GridItem[][] {
    return grid.map((row) => row.map((el) => [...el]));
}

const stepsNeeded = grid
    .flat()
    .reduce(
        (prev, x) => (x.length === 0) ? prev - 1 : prev,
        grid.length * grid[0].length,
    );
function checkValid(grid: GridItem[][]): boolean {
    // walk around the grid to check if it's valid
    const pos = { x: 0, y: 0 };
    let facing: Direction = dr;

    let steps = 0;

    do {
        // walk one tile
        pos.x += facing.x;
        pos.y += facing.y;
        steps++;

        const cell = maybeGetItem(grid, pos);

        if (cell === undefined) return false;
        if (cell.length > 1) throw Error("uncertainty!");

        const trace = cell[0];

        // face the new direction that isn't the one we came from
        const nextFace = trace
            .filter((dir) =>
                !(
                    (dir.x === -facing.x) &&
                    (dir.y === -facing.y)
                )
            );
        if (nextFace === undefined) throw Error("what?");
        if (nextFace.length !== 1) return false;

        facing = nextFace[0];
    } while (!(pos.x === 0 && pos.y === 0));

    return steps === stepsNeeded;
}

console.log("calculating...");
// wave function collapse
if (part === 1) doCalculations(grid);
else {
    console.log("part 2");

    console.log("base calculations");
    doCalculations(grid);
    console.log("making new grid");
    const newGrid = collapse(grid);

    if (newGrid === false) throw Error("grid has no solutions");

    for (let i = 0; i < grid.length; i++) {
        grid[i] = newGrid[i];
    }
}
console.log("calculated");

console.log();

const posGrid = gridCompute(grid);
console.log("posGrid:");
prettyPrint(posGrid);

console.log();

const goodGrid = gridCompute(grid, true);
console.log("goodGrid:");
prettyPrint(goodGrid);

const costsGrid = gridMap(goodGrid, (el) => {
    switch (el) {
        case "|":
            return 2;
        case "-":
            return 3;
        case "F":
            return 5;
        case "7":
            return 7;
        case "L":
            return 11;
        case "J":
            return 13;
        case "#":
        case ".":
        default:
            return 0;
    }
});

//console.log("costGrid:");
//console.log(costsGrid);

const moreCostsGrid = costsGrid.map((row, y) =>
    row.map((el, x) => el * (1 + y + x * 1000))
);

//console.log("moreCostsGrid:");
//console.log(moreCostsGrid);

const totalCost = moreCostsGrid.flat().reduce((acc, cur) => acc + cur, 0);

console.log("totalCost:", totalCost);
