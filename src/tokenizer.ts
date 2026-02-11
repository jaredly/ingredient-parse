import { canonicalizeUnit, normalizeForLookup, normalizeText, parseLeadingQuantity } from "./normalize";

export interface IngredientTokens {
    raw: string;
    normalized: string;
    quantity?: {
        raw: string;
        value?: number;
        min?: number;
        max?: number;
        approximate?: boolean;
    };
    unit?: string;
    ingredientFragment: string;
    prepFragments: string[];
    comments: string[];
}

const PREP_KEYWORDS = [
    "to taste",
    "divided",
    "optional",
    "peeled",
    "seeded",
    "chopped",
    "sliced",
    "diced",
    "thawed",
    "melted",
    "crushed",
    "rinsed",
    "halved",
];

function splitPrepAndIngredient(fragment: string): {
    ingredientFragment: string;
    prepFragments: string[];
    comments: string[];
} {
    const comments: string[] = [];
    const prepFragments: string[] = [];

    let text = fragment.trim();
    text = text.replace(/\(([^)]+)\)/g, (_, inner: string) => {
        comments.push(inner.trim());
        return "";
    });

    const dashParts = text.split(/\s+-\s+/);
    if (dashParts.length > 1) {
        const head = dashParts[0];
        text = head ? head.trim() : "";
        const trailing = dashParts.slice(1).join(" - ").trim();
        if (trailing) prepFragments.push(trailing);
    }

    const commaParts = text.split(",");
    let ingredientFragment = commaParts[0]?.trim() ?? "";
    const commaTail = commaParts
        .slice(1)
        .map((x) => x.trim())
        .filter(Boolean);
    prepFragments.push(...commaTail);

    for (const key of PREP_KEYWORDS) {
        const idx = ingredientFragment.toLowerCase().indexOf(` ${key}`);
        if (idx > 0) {
            prepFragments.push(ingredientFragment.slice(idx + 1).trim());
            ingredientFragment = ingredientFragment.slice(0, idx).trim();
            break;
        }
    }

    return {
        ingredientFragment,
        prepFragments,
        comments,
    };
}

export function tokenizeIngredientLine(raw: string): IngredientTokens {
    const normalized = normalizeText(raw);
    const lead = parseLeadingQuantity(normalized);

    let tail = normalized;
    let quantity: IngredientTokens["quantity"] | undefined;
    if (lead) {
        const nextQuantity: NonNullable<IngredientTokens["quantity"]> = {
            raw: lead.raw,
        };
        if (lead.value !== undefined) nextQuantity.value = lead.value;
        if (lead.min !== undefined) nextQuantity.min = lead.min;
        if (lead.max !== undefined) nextQuantity.max = lead.max;
        if (lead.approximate !== undefined) nextQuantity.approximate = lead.approximate;
        quantity = nextQuantity;
        tail = lead.rest;
    }

    let unit: string | undefined;
    const tailParts = tail.split(" ").filter(Boolean);
    if (tailParts.length > 0 && tailParts[0]) {
        const maybeUnit = canonicalizeUnit(tailParts[0]);
        if (maybeUnit) {
            unit = maybeUnit;
            tail = tailParts.slice(1).join(" ");
        }
    }

    const prepSplit = splitPrepAndIngredient(tail);
    let ingredientFragment = prepSplit.ingredientFragment;
    if (!unit && ingredientFragment) {
        const words = ingredientFragment.split(" ").filter(Boolean);
        const firstWord = words[0];
        if (firstWord) {
            const deferredUnit = canonicalizeUnit(firstWord);
            if (deferredUnit && words.length > 1) {
                unit = deferredUnit;
                ingredientFragment = words.slice(1).join(" ");
            }
        }
    }

    const result: IngredientTokens = {
        raw,
        normalized: normalizeForLookup(normalized),
        ingredientFragment,
        prepFragments: prepSplit.prepFragments,
        comments: prepSplit.comments,
    };
    if (quantity) result.quantity = quantity;
    if (unit) result.unit = unit;
    return result;
}
