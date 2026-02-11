import { execSync } from "child_process";
import fs from "fs";

// const lines = fs.readFileSync('./data/epicurious_13k.txt', 'utf-8').split('\n')
// for (let i=0; i<lines.length; i+=1000) {
//     fs.writeFileSync(`./data/ep_split/${(i/1000).toString().padStart(2, '0')}.txt`, lines.slice(i, i + 1000).join('\n'))
// }
for (let i = 0; i < 69; i += 1000) {
    // fs.writeFileSync(`./data/ep_split/${(i/1000).toString().padStart(2, '0')}.txt`, lines.slice(i, i + 1000).join('\n'))
    const out = execSync(`bun src/cli.ts --markdown --file ./data/ep_split/${i.toString().padStart(2, "0")}.txt`, { encoding: "utf-8" });
    fs.writeFileSync(`./data/ep_split/${i.toString().padStart(2, "0")}.md`, out);
}
