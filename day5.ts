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

const buttons: ((x: number) => number)[] = input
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

function testButtons() {
    console.log(add(3)(0));
    console.log(add(3)(3));

    console.log(mul(11)(123));

    console.log(div(7)(118));
    console.log(div(7)(16));

    console.log(replace("1", "8")(101));

    console.log(oct(123));

    console.log(bksp(26));
    console.log(bksp(2));
    console.log(bksp(0));
}

if (part === 0) testButtons();

const pushes = 3;

type NumberAndPath = {
    num: number;
    path: string[];
};

const numbersAndPaths: NumberAndPath[] = [{ num: 0, path: [] }];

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

const total = numbersAndPaths.reduce(
    (prev: number, curr: NumberAndPath) => prev + curr.num,
    0,
);

console.log(total);
