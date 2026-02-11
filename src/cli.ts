#!/usr/bin/env bun
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createIngredientParser } from "./index";
import type { ParsedIngredient } from "./types";

function usage(): void {
    console.log('Usage: bun run src/cli.ts [--line "..." | --file path] [--markdown]');
}

function markdownEscape(value: string): string {
    return value.replace(/\|/g, "\\|").replace(/\n/g, " ");
}

function quantityCell(parsed: ParsedIngredient): string {
    if (!parsed.quantity) return "";
    if (parsed.quantity.value !== undefined) return String(parsed.quantity.value);
    if (parsed.quantity.min !== undefined || parsed.quantity.max !== undefined) {
        const min = parsed.quantity.min !== undefined ? String(parsed.quantity.min) : "";
        const max = parsed.quantity.max !== undefined ? String(parsed.quantity.max) : "";
        return `${min}-${max}`;
    }
    return parsed.quantity.raw;
}

function alternativeQuantityCell(parsed: ParsedIngredient): string {
    if (!parsed.alternativeQuantity) return "";
    const q = parsed.alternativeQuantity;
    let value = q.raw;
    if (q.value !== undefined) value = String(q.value);
    if (q.min !== undefined || q.max !== undefined) {
        const min = q.min !== undefined ? String(q.min) : "";
        const max = q.max !== undefined ? String(q.max) : "";
        value = `${min}-${max}`;
    }
    return q.unit ? `${value} ${q.unit}` : value;
}

function unitQuantityCell(parsed: ParsedIngredient): string {
    if (!parsed.unitQuantity) return "";
    const q = parsed.unitQuantity;
    let value = q.raw;
    if (q.value !== undefined) value = String(q.value);
    if (q.min !== undefined || q.max !== undefined) {
        const min = q.min !== undefined ? String(q.min) : "";
        const max = q.max !== undefined ? String(q.max) : "";
        value = `${min}-${max}`;
    }
    return q.unit ? `${value} ${q.unit}` : value;
}

function renderMarkdownTable(rows: ParsedIngredient[]): string {
    const header = [
        "| raw | quantity | alternativeQuantity | unitQuantity | unit | ingredient | prep | confidence | strategy | comments | alternatives |",
        "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
    ];
    const body = rows.map((parsed) => {
        const comments = parsed.comments.join("; ");
        return `| ${markdownEscape(parsed.raw)} | ${markdownEscape(quantityCell(parsed))} | ${markdownEscape(alternativeQuantityCell(parsed))} | ${markdownEscape(unitQuantityCell(parsed))} | ${markdownEscape(parsed.unit ?? "")} | ${markdownEscape(parsed.ingredient ?? "")} | ${markdownEscape(parsed.prep ?? "")} | ${parsed.confidence} | ${markdownEscape(parsed.strategy)} | ${markdownEscape(comments)} | ${parsed.alternatives.length} |`;
    });
    return [...header, ...body].join("\n");
}

const args = process.argv.slice(2);
const parser = createIngredientParser(process.cwd());
const markdownMode = args.includes("--markdown");

if (args.length === 0) {
    usage();
    process.exit(1);
}

const lineIndex = args.indexOf("--line");
const lineValue = lineIndex >= 0 ? args[lineIndex + 1] : undefined;
if (lineValue) {
    const parsed = parser.parseLine(lineValue);
    if (markdownMode) {
        console.log(renderMarkdownTable([parsed]));
    } else {
        console.log(JSON.stringify(parsed, null, 2));
    }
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

    const parsedLines = lines.map((line) => parser.parseLine(line));
    if (markdownMode) {
        console.log(renderMarkdownTable(parsedLines));
    } else {
        for (const parsed of parsedLines) {
            console.log(JSON.stringify(parsed));
        }
    }
    process.exit(0);
}

usage();
process.exit(1);
