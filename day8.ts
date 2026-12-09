//const part = Number(Deno.args[0] ?? 1);

const input = Deno.readTextFileSync("input.txt");

type Params = [string, number, number];
const [seed, start, length]: Params = input
    .trim()
    .split("\n")
    .map(
        (line, i) => {
            const val = line.split(": ")[1];
            if (i > 0) return Number(val);
            return val;
        },
    ) as Params;

let str = seed;
for (let i = 0; str.length < start + length; i++) {
    const nextPart = str.slice(i, 2 * i + 1).split("").reverse().join("");
    str += nextPart;
}

const password = str.slice(start - 1, start + length - 1);
console.log(password);
