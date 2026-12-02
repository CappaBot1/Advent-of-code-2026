//const part = Number(Deno.args[0] ?? 1);

const input = Deno.readTextFileSync("input.txt");

const waypoints = "roygbv";
const l = waypoints.length;

const positions = new Map(waypoints.split("").map((l, i) => [l, i]));

let total = 0;
let position = 0;
for (const char of input) {
    const positionOfInstruction = positions.get(char);
    if (positionOfInstruction === undefined) continue;

    const difference = (positionOfInstruction - position + l - 1) % l + 1;

    total += difference;
    position = (position + difference) % l;
}

console.log(total);
