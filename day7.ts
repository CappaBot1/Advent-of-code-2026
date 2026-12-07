const part = Number(Deno.args[0] ?? 1);

const input = Deno.readTextFileSync("input.txt");

type LocationAt = { type: "at"; pos: Pos };
type LocationRel = { type: "rel"; rel: Pos; ref: Location };
type LocationBetween = { type: "between"; refA: Location; refB: Location };
type LocationEvil = { type: "evil"; mid: Location; ful: Location };
type LocationEvilR = { type: "evilr"; rel: Pos; ref: Location };
type LocationValue =
    | LocationAt
    | LocationRel
    | LocationBetween
    | LocationEvil
    | LocationEvilR;

const locationsMap = new Map<Location, LocationValue[]>();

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
                const pos = { x, y };
                addLocation(location, { type, pos });
                break;
            }
            case "between": {
                const refA = parts.shift()!;
                parts.shift(); // get "and" out of the way
                const refB = parts.shift()!;
                addLocation(location, { type, refA, refB });
                addLocation(refA, { type: "evil", mid: location, ful: refB });
                addLocation(refB, { type: "evil", mid: location, ful: refA });
                break;
            }
            default: {
                const [x, y] = type.split(",").map(Number);
                const rel = { x, y };
                parts.shift(); // get "from" out of the way
                const ref = parts.shift()!;
                addLocation(location, { type: "rel", rel, ref });
                addLocation(ref, {
                    type: "evilr",
                    rel: { x: -rel.x, y: -rel.y },
                    ref: location,
                });
            }
        }
    });

function addLocation(location: Location, out: LocationValue) {
    const value = locationsMap.get(location);
    if (value) {
        value.push(out);
    } else {
        locationsMap.set(location, [out]);
    }
}

type Location = string;
type Pos = { x: number; y: number };
//const locationsMemo = new Map<Location, Pos>(); // ? memoise this?

const weights = new Map([
    ["at", 1],
    ["rel", 2],
    ["between", 3],
    ["evilr", 4],
    ["evil", 5],
]);

// recursive top down approach
function findLocation(location: Location): Pos {
    console.log();
    console.log("finding location:", location);

    const wheres = locationsMap.get(location);
    //console.log("it's:", wheres);

    if (wheres === undefined) {
        console.error(location);
        throw Error("location was nowhere???");
    }

    // try not to do evil calculations
    wheres.sort((a, b) => weights.get(b.type)! - weights.get(a.type)!);

    while (wheres.length > 0) {
        const where = wheres.pop()!;
        console.log("checking:", where);
        //console.log("ways left:", wheres);
        /*if (where.type === "evil") {
            const { mid, ful } = where;
            const midl = locationsMap.get(mid)!;
            const full = locationsMap.get(ful)!;
            //console.log({ midl, full });

            const im = midl.findIndex((v) => {
                if (v.type !== "between") return false;
                return (v.refA === location) || (v.refB === location);
            });

            //console.log(im);

            const ima = midl.splice(im, 1)[0];

            const il = full.findIndex((v) => {
                if (v.type !== "evil") return false;
                return v.ful === location;
            });

            //console.log(il);

            const ila = full.splice(il, 1)[0];

            try {
                const w = findWhere(where);
                if (!w) continue;
                return w;
            } catch (_) {
                console.log("couldn't find evil location:", location);
                midl.push(ima);
                full.push(ila);
                continue;
            }
        } else*/ {
            try {
                const w = findWhere(where);
                if (!w) continue;
                return w;
            } catch (e) {
                console.log("couldn't find location:", location);
                if (e instanceof Error) {
                    console.error(e.message);
                    if (e.message !== "truly couldn't find location") {
                        console.log("---------");
                        alert();
                    }
                }
                continue;
            }
        }
    }

    throw Error("truly couldn't find location");
}

function findWhere(where: LocationValue): Pos {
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
        case "evil": {
            const mid = findLocation(where.mid);
            const ful = findLocation(where.ful);
            const dx = ful.x - mid.x;
            const dy = ful.y - mid.y;
            return {
                x: mid.x - dx,
                y: mid.y - dy,
            };
        }
        case "evilr": {
            const refLocation = findLocation(where.ref);
            return {
                x: refLocation.x + where.rel.x,
                y: refLocation.y + where.rel.y,
            };
        }
    }
}

if (part === 1) {
    const shovel = findLocation("SHOVEL");
    console.log(`${shovel.x},${shovel.y}`);
} else {
    console.log(findLocation("BH"));
    //const X = findLocation("X");
    //console.log(`${X.x},${X.y}`);
}
