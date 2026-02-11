import { cleanIngredientName } from "./ingredientNameCleanup";
import type { ParsedIngredient } from "./types";

export const ingredientNames = (parsed: ParsedIngredient): string[] => {
    const names: string[] = [];
    if (parsed.ingredient) {
        names.push(parsed.ingredient);
    }
    for (const alt of parsed.alternatives) {
        names.push(...ingredientNames(alt));
    }
    return names;
};

export function gatherHighConfidenceIngredients(parsed: ParsedIngredient): string[] {
    const names: string[] = [];
    if ((parsed.confidence === "high" || parsed.confidence === "medium") && parsed.ingredient) {
        const cleaned = cleanIngredientName(parsed.ingredient);
        if (cleaned) names.push(cleaned);
    }
    for (const alt of parsed.alternatives) {
        names.push(...gatherHighConfidenceIngredients(alt));
    }
    return names;
}
