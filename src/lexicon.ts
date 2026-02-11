import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { normalizeForLookup } from "./normalize";

export interface IngredientLexicon {
    terms: Set<string>;
    hasMatch(fragment: string): boolean;
}

function parseCsvFirstColumn(content: string): string[] {
    const lines = content.split(/\r?\n/).filter(Boolean);
    const values: string[] = [];
    for (const line of lines) {
        const value = line.split(",")[0]?.replace(/^"|"$/g, "").trim();
        if (value) values.push(value);
    }
    return values;
}

function normalizeTerm(term: string): string {
    return normalizeForLookup(term)
        .replace(/\b(whole|fresh|dried|ground|large|small|medium|lean|skinless|boneless)\b/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

export function loadLexicon(repoRoot: string): IngredientLexicon {
    // const csvPath = resolve(repoRoot, "IngredientList.csv");
    const txtPath = resolve(repoRoot, "ing.txt");

    // const csvValues = parseCsvFirstColumn(readFileSync(csvPath, "utf8"));
    const txtValues = readFileSync(txtPath, "utf8").split(/\r?\n/).filter(Boolean);

    const terms = new Set<string>();
    for (const term of [...txtValues]) {
        const normalized = normalizeTerm(term);
        if (normalized.length >= 3) terms.add(normalized);
    }

    return {
        terms,
        hasMatch(fragment: string): boolean {
            const normalized = normalizeTerm(fragment);
            if (!normalized) return false;
            if (terms.has(normalized)) return true;

            const words = normalized.split(" ");
            if (words.length > 1) {
                for (let width = Math.min(4, words.length); width >= 1; width -= 1) {
                    for (let i = 0; i + width <= words.length; i += 1) {
                        const gram = words.slice(i, i + width).join(" ");
                        if (terms.has(gram)) return true;
                    }
                }
            }

            return false;
        },
    };
}
