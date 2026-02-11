#!/usr/bin/env bun
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createIngredientParser } from "./index";

function usage(): void {
    console.log('Usage: bun run src/cli.ts [--line "..." | --file path]');
}

const args = process.argv.slice(2);
const parser = createIngredientParser(process.cwd());

if (args.length === 0) {
    usage();
    process.exit(1);
}

const lineIndex = args.indexOf("--line");
const lineValue = lineIndex >= 0 ? args[lineIndex + 1] : undefined;
if (lineValue) {
    const parsed = parser.parseLine(lineValue);
    console.log(JSON.stringify(parsed, null, 2));
    process.exit(0);
}

const fileIndex = args.indexOf("--file");
const fileValue = fileIndex >= 0 ? args[fileIndex + 1] : undefined;
if (fileValue) {
    const filePath = resolve(process.cwd(), fileValue);
    const lines = readFileSync(filePath, "utf8")
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

    for (const line of lines) {
        const parsed = parser.parseLine(line);
        console.log(JSON.stringify(parsed));
    }
    process.exit(0);
}

usage();
process.exit(1);
