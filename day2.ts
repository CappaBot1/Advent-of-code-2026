const part = Number(Deno.args[0] ?? 1);

const input = Deno.readTextFileSync("input.txt");

const waypoints = "roygbv";
const l = waypoints.length;

const positions = new Map(waypoints.split("").map((l, i) => [l, i]));

function getTotalDistance(input: string) {
    let total = 0;
    let position = 0;
    for (const char of input) {
        const positionOfInstruction = positions.get(char);
        if (positionOfInstruction === undefined) continue;

        const difference = (positionOfInstruction - position + l - 1) % l + 1;

        total += difference;
        position = (position + difference) % l;
    }
    return total;
}

if (part === 1) {
    console.log(getTotalDistance(input));
} else {
    const counts = new Map();
    for (const char of input) {
        const count = counts.get(char);
        if (count) counts.set(char, count + 1);
        else counts.set(char, 1);
    }

    const order = waypoints[0] + [...waypoints.slice(1)].reverse().join("");

    let newInput = "";
    for (const char of order) {
        const count = counts.get(char);
        if (count === undefined) continue;

        newInput += new Array(count).fill(char).join("");
    }

    console.log(getTotalDistance(newInput));
}
