import { readFileSync } from "node:fs";
import { join } from "node:path";
import { normalizeForLookup } from "./normalize";

export interface IngredientLexicon {
    terms: Set<string>;
    hasMatch(fragment: string): boolean;
}

function normalizeTerm(term: string): string {
    return normalizeForLookup(term)
        .replace(/\b(whole|fresh|dried|ground|large|small|medium|lean|skinless|boneless)\b/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

export function loadLexicon(repoRoot: string): IngredientLexicon {
    const txtPath = join(import.meta.dirname, "ingredients.txt");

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
