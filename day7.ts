import * as mathjs from "npm:mathjs";
// > oh no! adding library import!
// I'm proud of my part 1 and part 2 is something I think is too hard for me to solve

const part = Number(Deno.args[0] ?? 1);

const input = Deno.readTextFileSync("input.txt");

if (part === 1) {
    type LocationAt = { type: "at"; pos: Pos };
    type LocationRel = { type: "rel"; rel: Pos; ref: Location };
    type LocationBetween = { type: "between"; refA: Location; refB: Location };
    type LocationValue = LocationAt | LocationRel | LocationBetween;

    const locationsMap = new Map<Location, LocationValue>();

    input
        .trim()
        .split("\n")
        .forEach((line) => {
            const parts = line.split(" ");
            const location = parts.shift()!;
            parts.shift(); // get "is" out of the way
            const type = parts.shift()!;

            let out: LocationValue;
            switch (type) {
                case "at": {
                    const [x, y] = parts.shift()!.split(",").map(Number);
                    const pos = { x, y };
                    out = { type, pos };
                    break;
                }
                case "between": {
                    const refA = parts.shift()!;
                    parts.shift(); // get "and" out of the way
                    const refB = parts.shift()!;
                    out = { type, refA, refB };
                    break;
                }
                default: {
                    const [x, y] = type.split(",").map(Number);
                    const rel = { x, y };
                    parts.shift(); // get "from" out of the way
                    const ref = parts.shift()!;
                    out = { type: "rel", rel, ref };
                }
            }
            locationsMap.set(location, out);
        });

    type Location = string;
    type Pos = { x: number; y: number };
    //const locationsMemo = new Map<Location, Pos>(); // ? memoise this?

    // recursive top down approach
    // deno-lint-ignore no-inner-declarations
    function findLocation(location: Location): Pos {
        //console.log("finding location:", location);

        const where = locationsMap.get(location);
        //console.log("it's:", where);

        if (where === undefined) throw Error("location was nowhere???");

        switch (where.type) {
            case "at":
                return where.pos;
            case "rel": {
                const refLocation = findLocation(where.ref);
                return {
                    x: refLocation.x + where.rel.x,
                    y: refLocation.y + where.rel.y,
                };
            }
            case "between": {
                const refA = findLocation(where.refA);
                const refB = findLocation(where.refB);
                return {
                    x: (refA.x + refB.x) / 2,
                    y: (refA.y + refB.y) / 2,
                };
            }
        }
    }

    const shovel = findLocation("SHOVEL");

    console.log(`${shovel.x},${shovel.y}`);
} else {
    console.log("solving part 2");

    type Rule = {
        locations: { name: string; coefficient: number }[];
        constants: { x: number; y: number };
    };

    const rules: Rule[] = [];

    input
        .trim()
        .split("\n")
        .forEach((line) => {
            const parts = line.split(" ");
            const location = parts.shift()!;
            parts.shift(); // get "is" out of the way
            const type = parts.shift()!;

            switch (type) {
                case "at": {
                    const [x, y] = parts.shift()!.split(",").map(Number);
                    rules.push({
                        locations: [{ name: location, coefficient: 1 }],
                        constants: { x, y },
                    });
                    break;
                }
                case "between": {
                    const refA = parts.shift()!;
                    parts.shift(); // get "and" out of the way
                    const refB = parts.shift()!;

                    // location = (refA + refB) / 2
                    // 2 * location = refA + refB
                    // 2 * location + -1 * refA + -1 * refB = 0

                    rules.push({
                        locations: [
                            { name: location, coefficient: 2 },
                            { name: refA, coefficient: -1 },
                            { name: refB, coefficient: -1 },
                        ],
                        constants: { x: 0, y: 0 },
                    });
                    break;
                }
                default: {
                    const [x, y] = type.split(",").map(Number);
                    parts.shift(); // get "from" out of the way
                    const ref = parts.shift()!;

                    // location = rel + pos
                    // location + -1 * rel = pos
                    rules.push({
                        locations: [
                            { name: location, coefficient: 1 },
                            { name: ref, coefficient: -1 },
                        ],
                        constants: { x, y },
                    });
                }
            }
        });

    // this will map names to their index number
    const namesMap = new Map<string, number>();

    let n = 0;
    for (const rule of rules) {
        console.log(rule);
        for (const { name } of rule.locations) {
            const val = namesMap.get(name);
            if (val !== undefined) continue;
            namesMap.set(name, n++);
        }
    }

    console.log(namesMap);

    const m: number[][] = [];
    const cx: number[] = [];
    const cy: number[] = [];

    for (const rule of rules) {
        const arr = new Array(n).fill(0);
        for (const { name, coefficient } of rule.locations) {
            const locationIndex = namesMap.get(name);
            if (locationIndex === undefined) {
                throw Error("location could not be found: " + name);
            }
            arr[locationIndex] += coefficient;
        }
        m.push(arr);
        cx.push(rule.constants.x);
        cy.push(rule.constants.y);
    }

    console.log(m);
    console.log(cx);
    console.log(cy);

    console.log(m.length);
    console.log(m[0].length);
    console.log(cx.length);
    console.log(cy.length);

    const name = "SHOVEL";
    const i = namesMap.get(name)!;
    const x = mathjs.lusolve(m, cx)[i];
    const y = mathjs.lusolve(m, cy)[i];

    console.log({ x, y });
}
