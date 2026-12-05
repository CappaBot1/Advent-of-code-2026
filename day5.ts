const part = Number(Deno.args[0] ?? 1);

const input = Deno.readTextFileSync("input.txt");

function add(num: number) {
    return function add(x: number) {
        return Number(x.toString() + num.toString());
    };
}

function mul(num: number) {
    return function mul(x: number) {
        return x * num;
    };
}

function div(num: number) {
    return function div(x: number) {
        return Math.floor(x / num);
    };
}

function replace(s: string, r: string) {
    return function replace(x: number) {
        return Number(x.toString().replaceAll(s, r));
    };
}

function oct(x: number): number {
    return Number(x.toString(8));
}

function bksp(x: number): number {
    return Number(x.toString().slice(0, -1));
}

let buttons: ((x: number) => number)[] = input
    .trim()
    .split(" ")
    .map((button) => {
        button = button.slice(1, -1);

        switch (button[0]) {
            case "*":
                return mul(Number(button.slice(1)));
            case "/":
                return div(Number(button.slice(1)));
            case "o":
                return oct;
            case "b":
                return bksp;
        }

        switch (button[1]) {
            case "-": {
                const [s, r] = button.split("->");
                return replace(s, r);
            }
        }

        if (Number.isFinite(Number(button))) {
            return add(Number(button));
        }

        throw Error("I don't know this button: " + button);
    });

if (part === 2) {
    buttons = buttons.map((fn) => {
        return function safeFn(x: number) {
            const res = fn(x);
            if (res.toString().length > 4) return x;
            return res;
        };
    });
}

const pushes = 3;

type NumberAndPath = {
    num: number;
    path: string[];
};

const numbersAndPaths: NumberAndPath[] = [{ num: 0, path: [] }];

if (part === 1) {
    for (let i = 0; i < pushes; i++) {
        for (const { num, path } of [...numbersAndPaths]) {
            for (const button of buttons) {
                const numOut = button(num);
                const index = numbersAndPaths.find((x: NumberAndPath) =>
                    x.num === numOut
                );
                
                if (index === undefined) {
                    numbersAndPaths.push({
                        num: numOut,
                        path: [...path, button.name],
                    });
                }
            }
        }
    }
} else {
    let changed = false;
    do {
        changed = false;

        for (const { num, path } of [...numbersAndPaths]) {
            for (const button of buttons) {
                const numOut = button(num);
                const index = numbersAndPaths.find((x: NumberAndPath) =>
                    x.num === numOut
                );

                if (index === undefined) {
                    changed = true;
                    numbersAndPaths.push({
                        num: numOut,
                        path: [...path, button.name],
                    });
                }
            }
        }
    } while (changed);
}

const total = numbersAndPaths.reduce(
    (prev: number, curr: NumberAndPath) => prev + curr.num,
    0,
);

console.log(total);
