import { humanReadableFraction } from "./humanReadableFraction";
import { cleanIngredientName } from "./ingredientNameCleanup";
import type { ParsedIngredient } from "./types";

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
export function renderMarkdownTable(rows: ParsedIngredient[]): string {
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
export const textView = (row: ParsedIngredient): string => {
    const iw = 30;
    const uw = 10;
    const qw = 20;
    const ciw = 20;
    const ar = "- ".padStart(iw + ciw + uw + qw + 3 * 4, " ");
    return [
        `${trunc(quantityCell(row), qw).padStart(qw, " ")} | ${trunc(row.unit ?? "", uw).padEnd(uw, " ")} | ${trunc(cleanIngredientName(row.ingredient ?? "") ?? "", ciw).padEnd(ciw, " ")} | ${trunc(row.ingredient ?? "", iw).padEnd(iw, " ")} | ${row.raw}`,
        row.unitQuantity ? ar + `unit: ` + unitQuantityCell(row) : null,
        row.alternativeQuantity ? ar + `alt: ` + alternativeQuantityCell(row) : null,
        row.comments.length ? ar + "comments: " + row.comments.join("; ") : null,
        row.prep ? ar + "prep: " + row.prep : null,
    ]
        .filter(Boolean)
        .join("\n");
};
