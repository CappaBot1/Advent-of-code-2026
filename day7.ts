import * as z3 from "npm:z3-solver";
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

    const api = await z3.init();
    const ctx = new api.Context("main");

    const solverx = new ctx.Solver();
    const solvery = new ctx.Solver();

    type LocationValue = z3.Arith;
    const xMap = new Map<string, LocationValue>();
    const yMap = new Map<string, LocationValue>();

    // deno-lint-ignore no-inner-declarations
    function getThingOrAdd(
        map: Map<string, LocationValue>,
        name: string,
    ): LocationValue {
        let val = map.get(name);
        if (val !== undefined) return val;
        val = ctx.Real.const(name);
        map.set(name, val);
        return val;
    }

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

                    const locx = getThingOrAdd(xMap, location);
                    const locy = getThingOrAdd(yMap, location);

                    solverx.add(locx.eq(x));
                    solvery.add(locy.eq(y));
                    break;
                }
                case "between": {
                    const refA = parts.shift()!;
                    parts.shift(); // get "and" out of the way
                    const refB = parts.shift()!;

                    const locx = getThingOrAdd(xMap, location);
                    const refax = getThingOrAdd(xMap, refA);
                    const refbx = getThingOrAdd(xMap, refB);

                    const locy = getThingOrAdd(yMap, location);
                    const refay = getThingOrAdd(yMap, refA);
                    const refby = getThingOrAdd(yMap, refB);

                    solverx.add(locx.eq(refax.add(refbx).div(2)));
                    solvery.add(locy.eq(refay.add(refby).div(2)));
                    
                    break;
                }
                default: {
                    const [x, y] = type.split(",").map(Number);
                    parts.shift(); // get "from" out of the way
                    const ref = parts.shift()!;

                    const locx = getThingOrAdd(xMap, location);
                    const refx = getThingOrAdd(xMap, ref);

                    const locy = getThingOrAdd(yMap, location);
                    const refy = getThingOrAdd(yMap, ref);

                    solverx.add(locx.eq(refx.add(x)));
                    solvery.add(locy.eq(refy.add(y)));
                    break;
                }
            }
        });

    const name = "X";
    console.log("solving for:", name);

    const checkx = await solverx.check();
    console.log("checkx:", checkx);

    const checky = await solvery.check();
    console.log("checky:", checky);

    if (checkx !== "sat") throw Error("checx not sat");
    if (checky !== "sat") throw Error("checy not sat");

    console.log(solverx.model().toString());
    console.log(solvery.model().toString());

    await z3.killThreads(api.em);
}
