const part = Number(Deno.args[0] ?? 1);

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

if (part === 1) {
    let str = seed;
    for (let i = 0; str.length < start + length; i++) {
        const nextPart = str.slice(i, 2 * i + 1).split("").reverse().join("");
        str += nextPart;
    }

    const password = str.slice(start - 1, start + length - 1);
    console.log(password);
} else {
    const evilStart = start + 100000000000000;

    // deno-lint-ignore no-inner-declarations
    function getCharAt(i: number): string {
        if (i < seed.length) return seed[i];

        // best variable names ever
        const n = i - seed.length;
        const x = Math.floor(0.5 + Math.sqrt(2 * n + 0.25));
        const b = x * (x + 1) / 2;
        const d = b - n - 1;
        const g = x + d - 1;

        return getCharAt(g);
    }

    const password = Array.from({ length })
        .fill(0)
        .map((_, i) => evilStart + i - 1)
        .map((x) => getCharAt(x))
        .join("");

    console.log(password);
}
