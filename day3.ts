//const part = Number(Deno.args[0] ?? 1);

const input = Deno.readTextFileSync("input.txt");

const trees = input.trim().split("\n").map((line) =>
    line.split("").map((x) => x === "#")
);

const n = trees[0].length;

type Position = {
    x: number;
    y: number;
};

const treePositions: Position[] = [];

trees.forEach((line, y) => {
    line.forEach((t, x) => {
        if (t) treePositions.push({ x, y });
    });
});

let count = 0;

for (const { x, y } of treePositions) {
    if (x === n - 1 || y === n - 1) continue; // skip edges
    const treeLine = trees[y];
    for (let i = x + 1; i < n; i++) {
        if (!treeLine[i]) continue;
        const size = i - x;

        const bl: Position = { x, y: y + size };
        if (bl.x >= n || bl.y >= n) continue;
        const br: Position = { x: i, y: y + size };
        if (br.x >= n || br.y >= n) continue;

        if (trees[bl.y][bl.x] && trees[br.y][br.x]) {
            count++;
        }
    }
}

console.log(count);
