#!/usr/bin/env bun
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import minimist from "minimist";
import { createIngredientParser } from "./index";
import { showIngredientsList } from "./showIngredientsList";
import { textView, renderMarkdownTable } from "./textView";

function usage(): void {
    console.log('Usage: bun run src/cli.ts [--line "..." | --file path] [--markdown] [--text] [--ingredient-list]');
}

export const argv = minimist(process.argv.slice(2), {
    string: ["line", "file", "out"],
    boolean: ["markdown", "text", "ingredient-list"],
    alias: {
        l: "line",
        f: "file",
    },
});
const parser = createIngredientParser();
const markdownMode = Boolean(argv.markdown);
const textMode = Boolean(argv.text);
const ingredientListMode = Boolean(argv["ingredient-list"]);

if (!argv.line && !argv.file) {
    usage();
    process.exit(1);
}

const getInput = () => {
    const lineValue = typeof argv.line === "string" ? argv.line : Array.isArray(argv.line) ? argv.line[0] : undefined;
    if (lineValue) {
        return { ingredients: [parser.parseLine(lineValue)], recipes: [] };
    }
    const fileValue = typeof argv.file === "string" ? argv.file : Array.isArray(argv.file) ? argv.file[0] : undefined;
    if (fileValue) {
        const filePath = resolve(process.cwd(), fileValue);
        const lines = readFileSync(filePath, "utf8")
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean);

        if (lines[0] === "with-ids") {
            const idsForLines: number[][] = [];
            return {
                ingredients: lines.slice(1).map((line) => {
                    const [ingredient, recipeIds] = line.split(" ::: ");
                    idsForLines.push(recipeIds!.split(" ").map((n) => Number(n)));
                    return parser.parseLine(ingredient!);
                }),
                recipes: idsForLines,
            };
        } else {
            return { ingredients: lines.map((line) => parser.parseLine(line)), recipes: [] };
        }
    }
    usage();
    process.exit(1);
};

const simpleOut = (v: string) => {
    if (typeof argv.out === "string") {
        writeFileSync(argv.out, v);
    } else {
        console.log(v);
    }
};

const { ingredients: parsedLines, recipes } = getInput();
if (ingredientListMode) {
    showIngredientsList(parsedLines, recipes, argv.out);
} else if (textMode) {
    simpleOut(parsedLines.map(textView).join("\n\n"));
} else if (markdownMode) {
    simpleOut(renderMarkdownTable(parsedLines));
} else {
    simpleOut(parsedLines.map((parsed) => JSON.stringify(parsed)).join("\n"));
}
process.exit(0);
