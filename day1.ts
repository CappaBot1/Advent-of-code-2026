const part = Number(Deno.args[0] ?? 1);

const input = Deno.readTextFileSync("input.txt");

const lines = input.trim().split("\n");

const numbers = lines.map(Number);

const freq = new Map();
for (const number of numbers) {
    const thing = freq.get(number);
    if (thing) freq.set(number, thing + 1);
    else freq.set(number, 1);
}

const arr = [...freq];

arr.sort((a, b) => b[1] - a[1]);

const chosenNums = (
    (part === 1) ? arr.slice(0, 3) : arr.slice(arr.length - 3)
)
    .map((x) => x[0]);

const product = chosenNums.reduce((cur, acc) => acc * cur, 1);

console.log(product);
