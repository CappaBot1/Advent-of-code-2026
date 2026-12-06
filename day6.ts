const part = Number(Deno.args[0] ?? 1);

const input = Deno.readTextFileSync("input.txt");

const connections = new Map<number, number[]>();

input
    .trim()
    .split("\n")
    .forEach((line) => {
        const parts = line.split("-");
        const light = Number(parts[0]);
        const others = parts[1].split(",").map(Number);
        for (const other of others) {
            addConnection(light, other);
            addConnection(other, light);
        }
    });

function addConnection(light: number, other: number) {
    const entry = connections.get(light);
    if (entry === undefined) {
        connections.set(light, [other]);
    } else {
        entry.push(other);
    }
}

const n = Math.sqrt(connections.size);

const connectionsArr = [...connections.entries()];

type Connection = [number, number[]];

const grid: (Connection | null)[][] = new Array(n).fill(null).map((_) =>
    new Array(n)
);

for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
        let index = -1;

        if (i === 0) {
            if (j === 0) {
                index = connectionsArr.findIndex(([_, o]) => o.length === 2);
            } else {
                const left = grid[i][j - 1];
                if (left === null) throw Error("left was null");

                index = connectionsArr.findIndex(([t, o]) => {
                    if (o.length === 4) return false;
                    if (left[1].includes(t)) return true;
                });
            }
        } else {
            const up = grid[i - 1][j];
            if (up === null) throw Error("up was null");

            if (j === 0) {
                index = connectionsArr.findIndex(([t, o]) => {
                    if (o.length === 4) return false;
                    return up[1].includes(t);
                });
            } else {
                const left = grid[i][j - 1];
                if (left === null) throw Error("left was null");

                index = connectionsArr.findIndex(([t, _]) => {
                    return left[1].includes(t) && up[1].includes(t);
                });
            }
        }

        const light = (index >= 0) ? connectionsArr.splice(index, 1)[0] : null;
        grid[i][j] = light;
    }
}

if (part === 1) {
    const middle = (n - 1) / 2;
    const middleConnection = grid[middle][middle];


    if (middleConnection === null) throw Error("middle was null");

    console.log(middleConnection[0]);
} else {
    const simpleGrid = grid.map((row) => row.map((x) => x ? x[0] : null));

    const positions = new Map(
        simpleGrid.flatMap((row, y) => row.map((d, x) => [d, { x, y }])),
    );

    const isTestInput = positions.size < 100;

    const desiredPositionsArr = isTestInput
        ? [[11, 20], [10, 22], [12, 20]] // small numbers for the sample input
        : [[47, 30], [29, 59], [56, 35]] // real, large numbers for actual input
    ;

    const desiredPositions = new Map(
        desiredPositionsArr.map(([x, y], i) => [i + 1, { x, y }]),
    );

    type Position = { x: number; y: number };

    // deno-lint-ignore no-inner-declarations
    function applyTransformation(fn: (pos: Position) => Position) {
        for (const [id, pos] of positions.entries()) {
            positions.set(id, fn(pos));
        }
    }

    // deno-lint-ignore no-inner-declarations
    function doTransformations(flip = false) {
        // transform point 1 to origin so we can scale later
        const rpos1 = positions.get(1)!;
        applyTransformation((pos) => {
            return {
                x: pos.x - rpos1.x,
                y: pos.y - rpos1.y,
            };
        });

        // but what if I flip it first???
        applyTransformation((pos) => {
            return flip
                ? {
                    x: pos.y,
                    y: pos.x,
                }
                : {
                    x: pos.x,
                    y: pos.y,
                };
        });

        // scale to get point 2 where it needs to be relative to point 1
        const dpos1 = desiredPositions.get(1)!;
        const dpos2 = desiredPositions.get(2)!;
        const dx = dpos2.x - dpos1.x;
        const dy = dpos2.y - dpos1.y;

        const rpos2 = positions.get(2)!;
        const sx = dx / rpos2.x;
        const sy = dy / rpos2.y;

        applyTransformation((pos) => {
            return {
                x: pos.x * sx,
                y: pos.y * sy,
            };
        });

        // transform to get point 1 where it needs to be
        applyTransformation((pos) => {
            return {
                x: pos.x + dpos1.x,
                y: pos.y + dpos1.y,
            };
        });
    }

    doTransformations();

    // check if 3 was in the right position
    const pos3 = positions.get(3)!;
    const dpos3 = desiredPositions.get(3)!;

    // if it's not in the right position, do the transformations again but flip it
    if (!(pos3.x === dpos3.x && pos3.y === dpos3.y)) {
        doTransformations(true);
    }

    // check if 3 was in the right position again, just incase
    const pos3s = positions.get(3)!;

    // if it's not in the right position, do the transformations again but flip it
    if (!(pos3s.x === dpos3.x && pos3s.y === dpos3.y)) {
        throw Error("3 was not in the right position!!!")
    }

    const pos = positions.get(isTestInput ? 7 : 2026)!;
    console.log(`${pos.x},${pos.y}`);
}
