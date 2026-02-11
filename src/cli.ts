#!/usr/bin/env bun
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createIngredientParser } from "./index";
import type { ParsedIngredient } from "./types";
import { humanReadableFraction } from "./humanReadableFraction";

function usage(): void {
    console.log('Usage: bun run src/cli.ts [--line "..." | --file path] [--markdown] [--text] [--ingredient-list]');
}

function markdownEscape(value: string): string {
    return value.replace(/\|/g, "\\|").replace(/\n/g, " ");
}

function measuredQuantityCell(measured: { raw: string; value?: number; min?: number; max?: number; unit: string }): string {
    let value = measured.raw;
    if (measured.value !== undefined) value = humanReadableFraction(measured.value);
    if (measured.min !== undefined || measured.max !== undefined) {
        const min = measured.min !== undefined ? humanReadableFraction(measured.min) : "";
        const max = measured.max !== undefined ? humanReadableFraction(measured.max) : "";
        value = `${min}-${max}`;
    }
    return `${value} ${measured.unit}`;
}

function quantityCell(parsed: ParsedIngredient): string {
    if (!parsed.quantity) return "";
    let value = parsed.quantity.raw;
    if (parsed.quantity.value !== undefined) value = humanReadableFraction(parsed.quantity.value);
    if (parsed.quantity.min !== undefined || parsed.quantity.max !== undefined) {
        const min = parsed.quantity.min !== undefined ? humanReadableFraction(parsed.quantity.min) : "";
        const max = parsed.quantity.max !== undefined ? humanReadableFraction(parsed.quantity.max) : "";
        value = `${min}-${max}`;
    }
    if (parsed.quantity.plusQuantities && parsed.quantity.plusQuantities.length > 0) {
        const plus = parsed.quantity.plusQuantities.map(measuredQuantityCell).join(" + ");
        return `${value} + ${plus}`;
    }
    return value;
}

function alternativeQuantityCell(parsed: ParsedIngredient): string {
    if (!parsed.alternativeQuantity) return "";
    const q = parsed.alternativeQuantity;
    let value = q.raw;
    if (q.value !== undefined) value = humanReadableFraction(q.value);
    if (q.min !== undefined || q.max !== undefined) {
        const min = q.min !== undefined ? humanReadableFraction(q.min) : "";
        const max = q.max !== undefined ? humanReadableFraction(q.max) : "";
        value = `${min}-${max}`;
    }
    if (q.unit) value = `${value} ${q.unit}`;
    if (q.plusQuantities && q.plusQuantities.length > 0) {
        const plus = q.plusQuantities.map(measuredQuantityCell).join(" + ");
        return `${value} + ${plus}`;
    }
    return value;
}

function unitQuantityCell(parsed: ParsedIngredient): string {
    if (!parsed.unitQuantity) return "";
    const q = parsed.unitQuantity;
    let value = q.raw;
    if (q.value !== undefined) value = humanReadableFraction(q.value);
    if (q.min !== undefined || q.max !== undefined) {
        const min = q.min !== undefined ? humanReadableFraction(q.min) : "";
        const max = q.max !== undefined ? humanReadableFraction(q.max) : "";
        value = `${min}-${max}`;
    }
    if (q.unit) value = `${value} ${q.unit}`;
    if (q.plusQuantities && q.plusQuantities.length > 0) {
        const plus = q.plusQuantities.map(measuredQuantityCell).join(" + ");
        return `${value} + ${plus}`;
    }
    return value;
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

const trunc = (v: string | undefined, l: number) => (v == null ? "" : v.length > l ? v.slice(0, l - 3) + "..." : v);

const textView = (row: ParsedIngredient): string => {
    const iw = 30;
    const uw = 10;
    const qw = 20;
    const ar = "- ".padStart(iw + uw + qw + 9, " ");
    return [
        `${trunc(quantityCell(row), qw).padStart(qw, " ")} | ${trunc(row.unit ?? "", uw).padEnd(uw, " ")} | ${trunc(row.ingredient ?? "", iw).padEnd(iw, " ")} | ${row.raw}`,
        row.unitQuantity ? ar + `unit: ` + unitQuantityCell(row) : null,
        row.alternativeQuantity ? ar + `alt: ` + alternativeQuantityCell(row) : null,
        row.comments.length ? ar + "comments: " + row.comments.join("; ") : null,
        row.prep ? ar + "prep: " + row.prep : null,
    ]
        .filter(Boolean)
        .join("\n");
};

const STRIP_WORDS = new Set([
    "fresh",
    "thawed",
    "frozen",
    "dried",
    "chopped",
    "minced",
    "diced",
    "sliced",
    "grated",
    "peeled",
    "seeded",
    "halved",
    "trimmed",
    "crushed",
    "rinsed",
    "divided",
    "roughly",
    "finely",
    "coarsely",
    "thinly",
    "lightly",
    "small",
    "medium",
    "large",
    "whole",
    "skinless",
    "boneless",
    "lean",
    "packed",
]);

function cleanIngredientName(name: string): string {
    const normalized = name
        .toLowerCase()
        .replace(/\([^)]*\)|\[[^\]]*\]/g, " ")
        .replace(/[^a-z0-9\s-]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    if (!normalized) return "";

    const cleaned = normalized
        .split(" ")
        .filter((word) => word && !STRIP_WORDS.has(word))
        .join(" ")
        .trim();
    return cleaned;
}

function gatherHighConfidenceIngredients(parsed: ParsedIngredient): string[] {
    const names: string[] = [];
    if (parsed.confidence === "high" && parsed.ingredient) {
        const cleaned = cleanIngredientName(parsed.ingredient);
        if (cleaned) names.push(cleaned);
    }
    if (parsed.alternatives.length > 0) {
        for (const alt of parsed.alternatives) {
            names.push(...gatherHighConfidenceIngredients(alt));
        }
    }
    return names;
}

const args = process.argv.slice(2);
const parser = createIngredientParser(process.cwd());
const markdownMode = args.includes("--markdown");
const textMode = args.includes("--text");
const ingredientListMode = args.includes("--ingredient-list");

if (args.length === 0) {
    usage();
    process.exit(1);
}

const lineIndex = args.indexOf("--line");
const lineValue = lineIndex >= 0 ? args[lineIndex + 1] : undefined;
if (lineValue) {
    const parsed = parser.parseLine(lineValue);
    if (ingredientListMode) {
        const names = [...new Set(gatherHighConfidenceIngredients(parsed))].sort((a, b) => a.localeCompare(b));
        console.log(names.join("\n"));
    } else if (textMode) {
        console.log(textView(parsed));
    } else if (markdownMode) {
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
    if (ingredientListMode) {
        const all = parsedLines.flatMap(gatherHighConfidenceIngredients);
        const names = [...new Set(all)].sort((a, b) => a.localeCompare(b));
        console.log(names.join("\n"));
    } else if (textMode) {
        console.log(parsedLines.map(textView).join("\n\n"));
    } else if (markdownMode) {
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
