//const part = Number(Deno.args[0] ?? 1);

const input = Deno.readTextFileSync("input.txt");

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
