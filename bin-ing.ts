import { readFileSync, writeFileSync } from "fs";

const [_, __, name] = process.argv;
let total = 0;
const lines = readFileSync(name, "utf-8")
    .split("\n")
    .map((line) => {
        const at = line.indexOf(" ");
        const count = line.slice(0, at);
        total += +count;
        const [name, full] = line.slice(at).trim().split(/\t+/);
        return { count: +count, name, full };
    });
const ats = [10, 20, 30, 100, 1000, 2000, 3000];
let sofar = 0;
for (let i = 0; i < lines.length; i++) {
    sofar += lines[i].count;
    if (ats.includes(i)) {
        console.log(`at ${i} (${((i / lines.length) * 100).toFixed(2)}%)`, sofar, `${((sofar / total) * 100).toFixed(2)}%`);
    }
    ats.forEach((at) => {
        if (lines[i].count >= at && lines[i + 1].count < at) {
            console.log(`>= ${at} - ${i} (${((i / lines.length) * 100).toFixed(2)}%)`, sofar, `${((sofar / total) * 100).toFixed(2)}%`);
            if (at === 30) {
                writeFileSync(
                    "./at-least-30.json",
                    JSON.stringify(
                        lines
                            .slice(0, i + 1)
                            .map((line) => ({ name: line.name.trim(), count: line.count }))
                            .sort(),
                        null,
                        2,
                    ),
                );
            }
        }
    });
}

console.log(total, lines.length);
