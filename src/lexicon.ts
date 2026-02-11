import { readFileSync } from "node:fs";
import { join } from "node:path";
import { normalizeForLookup } from "./normalize";
import { cleanIngredientName } from "./ingredientNameCleanup";

export interface IngredientLexicon {
    terms: Set<string>;
    hasMatch(fragment: string): boolean;
}

export function singularizeWord(word: string): string {
    if (word.endsWith("ies") && word.length > 3) return `${word.slice(0, -3)}y`;
    if (/(oes|ses|xes|zes|ches|shes)$/.test(word) && word.length > 4) return word.slice(0, -2);
    if (word.endsWith("s") && word.length > 2) return word.slice(0, -1);
    return word;
}

export function phraseVariants(phrase: string): string[] {
    const variants = new Set<string>([phrase]);
    const words = phrase.split(" ").filter(Boolean);
    if (words.length === 0) return [...variants];

    for (let i = 0; i < words.length; i += 1) {
        const word = words[i];
        if (!word) continue;
        const singular = singularizeWord(word);
        if (singular !== word) {
            const copy = words.slice();
            copy[i] = singular;
            variants.add(copy.join(" "));
        }
    }

    // Also try singularizing all words for fully plural phrases.
    const singularAll = words.map((w) => singularizeWord(w)).join(" ");
    variants.add(singularAll);
    return [...variants];
}

export function normalizeTerm(term: string): string {
    return normalizeForLookup(term)
        .replace(/\b(whole|fresh|dried|ground|large|small|medium|lean|skinless|boneless)\b/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

export function loadLexicon(): IngredientLexicon {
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
            const cleaned = cleanIngredientName(fragment);
            const normalized = normalizeTerm(cleaned || fragment);
            if (!normalized) return false;
            for (const variant of phraseVariants(normalized)) {
                if (terms.has(variant)) return true;
            }

            const words = normalized.split(" ");
            if (words.length > 1) {
                for (let width = Math.min(4, words.length); width >= 1; width -= 1) {
                    for (let i = 0; i + width <= words.length; i += 1) {
                        const gram = words.slice(i, i + width).join(" ");
                        for (const variant of phraseVariants(gram)) {
                            if (terms.has(variant)) return true;
                        }
                    }
                }
            }

            return false;
        },
    };
}
