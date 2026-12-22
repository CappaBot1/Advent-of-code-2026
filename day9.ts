const input = Deno.readTextFileSync("input.txt")
    .trim()
    .split("\n")
    .map((row) => row.split(""));

//console.log(input);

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

//console.log(rules);

const grid = input.map((r) => r.map((x) => [...rules.get(x)!]));

//console.log(grid);

const rows = input.length;
const cols = input[0].length;

//console.log({ rows, cols });

const calculations = input
    .map((r, y) =>
        r.map((_, x) => {
            return { x, y };
        })
    )
    .flat();

//console.log(calculations);

function doCalculations() {
    while (calculations.length > 0) {
        const { x, y } = calculations.pop()!;
        //console.log("checking:", x, y);
        const possibilities = maybeGetItem({ x, y });
        if (possibilities === undefined) continue;
        if (possibilities.length <= 1) continue;
        for (const possibility of [...possibilities]) {
            const possible = checkPossible({ x, y }, possibility);
            console.log(possible);
            if (!possible) {
                possibilities.splice(possibilities.indexOf(possibility), 1);
                for (const dir of [du, dd, dl, dr]) {
                    const { x: dx, y: dy } = dir;
                    // const otherPos = { x: x + dx, y: y + dy };
                    // const other = maybeGetItem({ x: x + dx, y: y + dy });
                    // if (other === undefined) continue;
                    // if (other.length <= 1) continue;
                    calculations.push({ x: x + dx, y: y + dy });
                }
            }
        }
        console.log();
        prettyPrint(grid);
    }
}

function checkPossible(
    { x, y }: { x: number; y: number },
    directions: Trace,
): boolean {
    console.log({ directions });
    for (const direction of directions) {
        console.log({ x, y, direction });
        const { x: dx, y: dy } = direction;

        const other = maybeGetItem({ x: x + dx, y: y + dy });

        if (other === undefined) return false;

        //console.log({ other });
        const otherPossible = other.some((trace) => {
            const tracePossible = trace.some((dir) => {
                console.log({ dir });
                return (dir.x === -dx) || (dir.y === -dy);
            });
            return tracePossible;
        });

        if (!otherPossible) return false;
    }

    // ! DO THIS
    const thisPossible = [du, dd, dl, dr]
        .every((dir) => {
            const { x: dx, y: dy } = dir;

            const other = maybeGetItem({ x: x + dx, y: y + dy });
            if (other === undefined) return true;
            return other.some((trace) => {
                const tracePossible = trace.some((dir) => {
                    console.log({ dir });
                    return (dir.x === -dx) || (dir.y === -dy);
                });
                console.log({ trace, tracePossible });
                return tracePossible;
            });
        });

    if (!thisPossible) return false;

    return true;
}

function maybeGetItem({ x, y }: { x: number; y: number }) {
    const row = grid[y];
    if (row === undefined) return undefined;
    return row[x];
}

//console.log(grid);

const reverseRules = rules
    .entries()
    .toArray()
    .map((arr) => arr.reverse() as [GridItem, string]);

function prettyPrint(grid: GridItem[][]) {
    console.log(
        grid.map((row) =>
            row.map((el) => {
                if (el.length > 1) return el.length;
                if (el.length === 0) return "#";
                return reverseRules.find(([v, _]) => v[0] === el[0])![1];
            }).join("")
        ).join("\n"),
    );
}

//prettyPrint(grid);
doCalculations();
