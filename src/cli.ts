#!/usr/bin/env bun
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import minimist from "minimist";
import { createIngredientParser } from "./index";
import type { ParsedIngredient } from "./types";
import { humanReadableFraction } from "./humanReadableFraction";
import { cleanIngredientName } from "./ingredientNameCleanup";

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

function gatherHighConfidenceIngredients(parsed: ParsedIngredient): string[] {
    const names: string[] = [];
    if ((parsed.confidence === "high" || parsed.confidence === "medium") && parsed.ingredient) {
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

const argv = minimist(process.argv.slice(2), {
    string: ["line", "file", "out"],
    boolean: ["markdown", "text", "ingredient-list"],
    alias: {
        l: "line",
        f: "file",
    },
});
const parser = createIngredientParser(process.cwd());
const markdownMode = Boolean(argv.markdown);
const textMode = Boolean(argv.text);
const ingredientListMode = Boolean(argv["ingredient-list"]);

if (!argv.line && !argv.file) {
    usage();
    process.exit(1);
}

const showIngredientsList = (lines: ParsedIngredient[], recipes: number[][]) => {
    const map = new Map<string, { raw: string; count: number; recipes: Set<number> }>();
    const rej: string[] = [];
    const rejectedRecipes = new Set<number>();
    const recipeIngredientNames = new Map<number, Set<string>>();

    /*
    ok, we want:
    - to know how many recipes have rejected lines

    */

    lines.forEach((line, i) => {
        const names = gatherHighConfidenceIngredients(line);
        if (names.length === 0) {
            rej.push(JSON.stringify(line));
            recipes[i]?.forEach((id) => rejectedRecipes.add(id));
        }
        names.forEach((name) => {
            if (map.has(name)) {
                const current = map.get(name)!;
                recipes[i]?.forEach((id) => current.recipes.add(id));
                current.count++;
            } else map.set(name, { raw: line.raw, count: 1, recipes: new Set(recipes[i]) });
            recipes[i]?.forEach((id) => {
                if (!recipeIngredientNames.has(id)) recipeIngredientNames.set(id, new Set());
                recipeIngredientNames.get(id)!.add(name);
            });
        });
    });

    const sorted = map
        .entries()
        .toArray()
        .sort((a, b) => b[1].count - a[1].count);
    const summary = sorted.map((line) => `${line[1].count.toString().padEnd(5)} ${line[0].padEnd(20, " ")}\t\t${line[1].raw}`).join("\n");

    const first = [10, 100, 1000, 10000];
    const covered = new Set<number>();
    for (let i = 0; i < sorted.length; i++) {
        sorted[i]![1].recipes.forEach((id) => {
            recipeIngredientNames.get(id)!.delete(sorted[i]![0]);
            if (!recipeIngredientNames.get(id)!.size) {
                covered.add(id);
            }
        });
        if (first.includes(i)) {
            console.log(`First ${i} ingredients cover ${covered.size} recipes`);
        }
    }

    if (typeof argv.out === "string") {
        writeFileSync(argv.out, summary);
        writeFileSync(argv.out + ".rej", rej.join("\n"));
        console.log(`Rejected Recipes: `, rejectedRecipes.size);
    }
};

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
    showIngredientsList(parsedLines, recipes);
} else if (textMode) {
    simpleOut(parsedLines.map(textView).join("\n\n"));
} else if (markdownMode) {
    simpleOut(renderMarkdownTable(parsedLines));
} else {
    simpleOut(parsedLines.map((parsed) => JSON.stringify(parsed)).join("\n"));
}
process.exit(0);
