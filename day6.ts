// const part = Number(Deno.args[0] ?? 1);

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

//console.log("connections:", connections.size);
const n = Math.sqrt(connections.size);

const connectionsArr = [...connections.entries()];
//console.log(connectionsArr);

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

                index = connectionsArr.findIndex(([t, o]) => {
                    return left[1].includes(t) && up[1].includes(t);
                });
            }
        }

        const light = (index >= 0) ? connectionsArr.splice(index, 1)[0] : null;
        grid[i][j] = light;
    }
}

// console.log(grid);

const middle = (n - 1) / 2;
const middleConnection = grid[middle][middle];

//console.log(middleConnection);

if (middleConnection === null) throw Error("middle was null");

console.log(middleConnection[0]);
