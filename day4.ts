const part = Number(Deno.args[0] ?? 1);

const input = Deno.readTextFileSync("input.txt");

let barcodes = input.trim().split("\n");

if (part === 2) {
    barcodes = [barcodes.join("")];
}

let totalCount = 0;
for (const barcode of barcodes) {
    sizeLoop: for (let size = 1; size <= barcode.length; size++) {
        const letterPossibilities: string[] = new Array(size).fill("?");

        // see if this size will work and with what instructions
        for (let start = 0; start < barcode.length; start += size) {
            const slice = barcode
                .slice(start, start + size)
                .padEnd(size, "?")
                .split("");

            for (let i = 0; i < slice.length; i++) {
                const letter = slice[i];
                if (letter === "?") continue;
                else if (letterPossibilities[i] === "?") {
                    letterPossibilities[i] = letter;
                } else if (letterPossibilities[i] !== letter) {
                    continue sizeLoop;
                }
            }
        }

        totalCount += size;
        break;
    }
}

console.log(totalCount);
