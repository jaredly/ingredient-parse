import { cleanIngredientName } from "./ingredientNameCleanup";
import type { ParsedIngredient } from "./types";

export function gatherHighConfidenceIngredients(parsed: ParsedIngredient): string[] {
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
