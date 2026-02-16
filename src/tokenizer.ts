import { canonicalizeUnit, consumeLeadingUnit, normalizeForLookup, normalizeText, parseLeadingQuantity } from "./normalize";
import type { AlternativeQuantity, MeasuredQuantity } from "./types";

export interface IngredientTokens {
    raw: string;
    normalized: string;
    quantity?: {
        raw: string;
        value?: number;
        min?: number;
        max?: number;
        approximate?: boolean;
        plusQuantities?: MeasuredQuantity[];
    };
    unit?: string;
    alternativeQuantity?: AlternativeQuantity;
    commentQuantities?: AlternativeQuantity[];
    ingredientFragment: string;
    ingredientPrepHints: string[];
    prepFragments: string[];
    comments: string[];
    ingredientForms?: string[];
}

const TRAILING_PREP_KEYWORDS = ["to taste", "divided"];
const UNIT_PREFIX_WORDS = new Set(["small", "little", "medium", "large", "thick", "generous", "heaping", "level", "heaped", "scant", "wide", "thin"]);
const SIZE_UNITS = new Set(["inch", "centimeter", "millimeter"]);
const COUNT_CONTAINER_UNITS = new Set([
    "package",
    "can",
    "jar",
    "bottle",
    "bag",
    "ball",
    "stick",
    "clove",
    "bunch",
    "sprig",
    "pinch",
    "head",
    "piece",
]);
const SINGULAR_CONTAINER_TOKENS = new Set(["piece"]);
const FRACTION_UNIT_WORDS: Record<string, number> = {
    quarter: 1 / 4,
};
const LEADING_ADJECTIVES = new Set([
    "unsalted",
    "salted",
    "raw",
    "pitted",
    "shelled",
    "fully-cooked",
    "peeled",
    "cored",
    "chopped",
    "seeded",
    "fresh",
    "frozen",
    "dried",
    "ripe",
    "firm",
    "soft",
    "hot",
    "cold",
    "lean",
    "boneless",
    "skinless",
    "thick",
    "thin",
    "large",
    "small",
    "sm.",
    "medium",
    "whole",
    "cooked",
    "bone-in",
    "very",
]);
const MERGEABLE_LEADING_ADJECTIVES = new Set([
    "unsalted",
    "salted",
    "cooked",
    "raw",
    "pitted",
    "shelled",
    "peeled",
    "cored",
    "chopped",
    "cubed",
    "diced",
    "seeded",
    "firm",
    "ripe",
]);
const PREP_PHRASE_HINTS = [
    /^for\b/i,
    /^to\b/i,
    /\bquartered\b/i,
    /\bhalved\b/i,
    /\bseeded\b/i,
    /\bthawed\b/i,
    /\bmelted\b/i,
    /\bdrained\b/i,
    /\bcut\b/i,
    /\bchopped?\b/i,
    /\bsliced?\b/i,
    /\bminced\b/i,
    /\bgrated\b/i,
    /\bdivided\b/i,
    /\brinsed\b/i,
    /\bpeeled\b/i,
];

function singularizeLastWord(phrase: string): string {
    const words = phrase.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return phrase.trim();
    const last = words[words.length - 1] ?? "";
    const lower = last.toLowerCase();
    let singular = last;

    if (/(ches|shes|sses|xes|zes)$/i.test(lower)) singular = last.slice(0, -2);
    else if (/ies$/i.test(lower) && last.length > 3) singular = `${last.slice(0, -3)}y`;
    else if (/s$/i.test(lower) && !/ss$/i.test(lower) && last.length > 1) singular = last.slice(0, -1);

    words[words.length - 1] = singular;
    return words.join(" ");
}

function startsWithAdjective(fragment: string): boolean {
    const words = fragment
        .trim()
        .split(/\s+/)
        .map((w) => w.toLowerCase());
    const first = words[0];
    const second = words[1];
    if (!first) return false;
    if (LEADING_ADJECTIVES.has(first)) return true;
    if ((first === "and" || first === "or") && second && LEADING_ADJECTIVES.has(second)) return true;
    return false;
}

function startsWithMergeableAdjective(fragment: string): boolean {
    const words = fragment
        .trim()
        .split(/\s+/)
        .map((w) => w.toLowerCase());
    const first = words[0];
    const second = words[1];
    if (!first) return false;
    if (MERGEABLE_LEADING_ADJECTIVES.has(first)) return true;
    if ((first === "and" || first === "or") && second && MERGEABLE_LEADING_ADJECTIVES.has(second)) return true;
    return false;
}

function leadingMergeableAdjective(fragment: string): string | undefined {
    const words = fragment
        .trim()
        .split(/\s+/)
        .map((w) => w.toLowerCase());
    const first = words[0];
    const second = words[1];
    if (!first) return undefined;
    if (MERGEABLE_LEADING_ADJECTIVES.has(first)) return first;
    if ((first === "and" || first === "or") && second && MERGEABLE_LEADING_ADJECTIVES.has(second)) return second;
    return undefined;
}

function hasLikelyIngredientNoun(fragment: string): boolean {
    const words = fragment
        .trim()
        .split(/\s+/)
        .map((w) => w.toLowerCase());
    const last = words[words.length - 1];
    if (!last) return false;
    if (last === "and" || last === "or") return false;
    if (MERGEABLE_LEADING_ADJECTIVES.has(last)) return false;
    return true;
}

function isDescriptorOnlyFragment(fragment: string): boolean {
    const words = fragment
        .trim()
        .split(/\s+/)
        .map((w) => w.toLowerCase())
        .filter(Boolean);
    if (words.length === 0) return false;
    return words.every((word) => {
        if (word === "and" || word === "or") return true;
        return LEADING_ADJECTIVES.has(word);
    });
}

function splitPrepAndIngredient(fragment: string): {
    ingredientFragment: string;
    ingredientPrepHints: string[];
    prepFragments: string[];
    comments: string[];
} {
    const comments: string[] = [];
    const prepFragments: string[] = [];
    const ingredientPrepHints: string[] = [];

    let text = fragment.trim();
    text = text.replace(/\(([^)]+)\)|\[([^\]]+)\]/g, (_, parenInner: string | undefined, squareInner: string | undefined) => {
        const inner = (parenInner ?? squareInner ?? "").trim();
        if (inner) comments.push(inner);
        return "";
    });

    const semicolonIndex = text.indexOf(";");
    if (semicolonIndex >= 0) {
        const after = text.slice(semicolonIndex + 1).trim();
        if (after) comments.push(after);
        text = text.slice(0, semicolonIndex).trim();
    }

    const dashParts = text.split(/\s+--?\s+/);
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
    if (commaTail.length > 0) {
        let cursor = 0;
        if (startsWithMergeableAdjective(ingredientFragment) && !hasLikelyIngredientNoun(ingredientFragment)) {
            while (cursor < commaTail.length) {
                if (hasLikelyIngredientNoun(ingredientFragment)) break;
                const candidate = commaTail[cursor];
                if (!candidate) break;
                if (!startsWithMergeableAdjective(candidate)) break;
                const hint = leadingMergeableAdjective(candidate);
                if (hint && !ingredientPrepHints.includes(hint)) ingredientPrepHints.push(hint);
                ingredientFragment = `${ingredientFragment}, ${candidate}`.trim();
                cursor += 1;
            }
        }
        // If the head is descriptor-like and next comma chunk carries the noun phrase,
        // keep it attached to the ingredient instead of forcing prep.
        if (cursor === 0) {
            const candidate = commaTail[0];
            const looksPrepLike = candidate ? PREP_PHRASE_HINTS.some((pattern) => pattern.test(candidate)) : false;
            if (candidate && isDescriptorOnlyFragment(ingredientFragment) && hasLikelyIngredientNoun(candidate) && !looksPrepLike) {
                ingredientFragment = `${ingredientFragment}, ${candidate}`.trim();
                cursor = 1;
            }
        }
        prepFragments.push(...commaTail.slice(cursor));
    }

    for (const key of TRAILING_PREP_KEYWORDS) {
        const idx = ingredientFragment.toLowerCase().indexOf(` ${key}`);
        if (idx > 0) {
            prepFragments.push(ingredientFragment.slice(idx + 1).trim());
            ingredientFragment = ingredientFragment.slice(0, idx).trim();
            break;
        }
    }

    return {
        ingredientFragment,
        ingredientPrepHints,
        prepFragments,
        comments,
    };
}

function parseLeadingMeasuredQuantity(fragment: string): { quantity: MeasuredQuantity; rest: string } | undefined {
    const normalized = fragment
        .trim()
        .replace(/^(\d+(?:\s+\d+\/\d+|\/\d+)?)\s*-\s*([a-zA-Z.]+)/, "$1 $2")
        .replace(/^([¼½¾⅐⅑⅒⅓⅔⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])\s*-\s*([a-zA-Z.]+)/, "$1 $2")
        .replace(/^(\d+(?:\.\d+)?)([a-zA-Z]+)/, "$1 $2");

    const parsed = parseLeadingQuantity(normalized);
    if (!parsed) return undefined;

    const tokens = parsed.rest.split(/\s+/).filter(Boolean);
    const unitMatch = consumeLeadingUnit(tokens);
    if (!unitMatch) return undefined;

    const quantity: MeasuredQuantity = {
        raw: parsed.raw,
        unit: unitMatch.unit,
    };
    if (parsed.value !== undefined) quantity.value = parsed.value;
    if (parsed.min !== undefined) quantity.min = parsed.min;
    if (parsed.max !== undefined) quantity.max = parsed.max;
    if (parsed.approximate !== undefined) quantity.approximate = parsed.approximate;
    return {
        quantity,
        rest: tokens.slice(unitMatch.consumed).join(" ").trim(),
    };
}

function extractLeadingPlusQuantities(fragment: string): { plusQuantities: MeasuredQuantity[]; rest: string } {
    let rest = fragment.trim();
    const plusQuantities: MeasuredQuantity[] = [];

    while (true) {
        const lowered = rest.toLowerCase();
        let consumed = 0;
        if (lowered.startsWith("plus ")) consumed = 5;
        else {
            const plusSymbol = rest.match(/^\+\s*/);
            if (plusSymbol) consumed = plusSymbol[0]?.length ?? 0;
        }
        if (consumed === 0) break;

        const parsed = parseLeadingMeasuredQuantity(rest.slice(consumed));
        if (!parsed) break;
        plusQuantities.push(parsed.quantity);
        rest = parsed.rest.trim();
    }

    return {
        plusQuantities,
        rest,
    };
}

export function parseAlternativeQuantity(fragment: string): AlternativeQuantity | undefined {
    const parsed = parseLeadingMeasuredQuantity(fragment);
    if (!parsed) return undefined;

    const alt: AlternativeQuantity = {
        raw: parsed.quantity.raw,
        unit: parsed.quantity.unit,
    };
    if (parsed.quantity.value !== undefined) alt.value = parsed.quantity.value;
    if (parsed.quantity.min !== undefined) alt.min = parsed.quantity.min;
    if (parsed.quantity.max !== undefined) alt.max = parsed.quantity.max;
    if (parsed.quantity.approximate !== undefined) alt.approximate = parsed.quantity.approximate;

    const plus = extractLeadingPlusQuantities(parsed.rest);
    if (plus.plusQuantities.length > 0) {
        alt.plusQuantities = plus.plusQuantities;
    }
    return alt;
}

export function tokenizeIngredientLine(raw: string): IngredientTokens {
    const normalized = normalizeText(raw);
    const lead = parseLeadingQuantity(normalized);

    let tail = normalized;
    let quantity: IngredientTokens["quantity"] | undefined;
    let unit: string | undefined;
    const commentQuantitiesFromLead: AlternativeQuantity[] = [];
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
        tail = tail.replace(/^(?:x|×)\s+/i, "");
    }

    let alternativeQuantity: AlternativeQuantity | undefined;
    if (!alternativeQuantity && quantity && !unit) {
        const leadingSizeAndContainer = tail.match(/^((?:\d+\s+)?\d+\/\d+|\d+(?:\.\d+)?)\s+([a-zA-Z.]+)\s+([a-zA-Z.]+)\b\s*(.*)$/);
        if (leadingSizeAndContainer?.[1] && leadingSizeAndContainer[2] && leadingSizeAndContainer[3]) {
            const sizeCandidate = `${leadingSizeAndContainer[1]} ${leadingSizeAndContainer[2]}`;
            const sizeAlt = parseAlternativeQuantity(sizeCandidate);
            const containerUnit = canonicalizeUnit(leadingSizeAndContainer[3]);
            if (sizeAlt && containerUnit && COUNT_CONTAINER_UNITS.has(containerUnit)) {
                alternativeQuantity = sizeAlt;
                unit = containerUnit;
                tail = (leadingSizeAndContainer[4] ?? "").trim();
            }
        }
    }

    const leadingBracket = tail.match(/^(?:\(([^)]+)\)|\[([^\]]+)\])\s*/);
    const leadingInner = leadingBracket?.[1] ?? leadingBracket?.[2];
    if (leadingBracket && leadingInner) {
        const altFromParen = parseAlternativeQuantity(leadingInner);
        if (altFromParen) {
            alternativeQuantity = altFromParen;
            tail = tail.slice(leadingBracket[0].length).trim();
        }
    }

    if (!alternativeQuantity) {
        const hyphenatedSize = tail.match(/^((?:\d+\s+)?\d+\/\d+|\d+(?:\.\d+)?)\s*-\s*([a-zA-Z.]+)\b\s+(.*)$/);
        if (hyphenatedSize?.[1] && hyphenatedSize[2] && hyphenatedSize[3]) {
            const candidate = `${hyphenatedSize[1]} ${hyphenatedSize[2]}`;
            const altFromHyphen = parseAlternativeQuantity(candidate);
            if (altFromHyphen) {
                alternativeQuantity = altFromHyphen;
                tail = hyphenatedSize[3].trim();
            }
        }
    }

    const tailParts = tail.split(" ").filter(Boolean);
    if (quantity && tailParts.length > 0) {
        const fractionWord = tailParts[0]?.toLowerCase() ?? "";
        const scale = FRACTION_UNIT_WORDS[fractionWord];
        if (scale !== undefined) {
            const nextUnit = consumeLeadingUnit(tailParts.slice(1));
            if (nextUnit) {
                if (quantity.value !== undefined) quantity.value *= scale;
                if (quantity.min !== undefined) quantity.min *= scale;
                if (quantity.max !== undefined) quantity.max *= scale;
                quantity.raw = `${quantity.raw} ${tailParts[0]}`;
                unit = nextUnit.unit;
                tail = tailParts.slice(1 + nextUnit.consumed).join(" ");
            } else if (fractionWord === "quarter") {
                unit = "quarter";
                tail = tailParts.slice(1).join(" ");
            }
        }
    }

    if (!unit && tailParts.length > 0) {
        const maybeUnit = consumeLeadingUnit(tailParts);
        if (maybeUnit) {
            unit = maybeUnit.unit;
            tail = tailParts.slice(maybeUnit.consumed).join(" ");
        }
    }

    const orMoreMatch = tail.match(/^or more\b/i);
    const preComments: string[] = [];
    if (orMoreMatch) {
        preComments.push("or more");
        tail = tail.slice(orMoreMatch[0].length).trim();
    }

    if (quantity) {
        const leadingInnerBracket = tail.match(/^(?:\(([^)]+)\)|\[([^\]]+)\])\s*/);
        const bracketInner = leadingInnerBracket?.[1] ?? leadingInnerBracket?.[2];
        if (leadingInnerBracket && bracketInner) {
            tail = tail.slice(leadingInnerBracket[0].length).trim();
            // Preserve for downstream assignment (unitQuantity vs alternativeQuantity).
            const parsed = parseAlternativeQuantity(bracketInner);
            if (parsed) {
                if (!alternativeQuantity) alternativeQuantity = parsed;
                else commentQuantitiesFromLead.push(parsed);
            }
        }

        const plus = extractLeadingPlusQuantities(tail);
        if (plus.plusQuantities.length > 0) {
            quantity.plusQuantities = plus.plusQuantities;
            tail = plus.rest;
        }
    }

    const prepSplit = splitPrepAndIngredient(tail);
    let ingredientFragment = prepSplit.ingredientFragment;
    if (quantity && unit && ingredientFragment) {
        const words = ingredientFragment.split(" ").filter(Boolean);
        const firstWord = words[0];
        const firstWordLower = firstWord?.toLowerCase();
        const firstUnit = firstWord ? canonicalizeUnit(firstWord) : undefined;
        if (SIZE_UNITS.has(unit) && firstUnit && COUNT_CONTAINER_UNITS.has(firstUnit) && words.length > 1) {
            alternativeQuantity = {
                raw: quantity.raw,
                unit,
            };
            if (quantity.value !== undefined) alternativeQuantity.value = quantity.value;
            if (quantity.min !== undefined) alternativeQuantity.min = quantity.min;
            if (quantity.max !== undefined) alternativeQuantity.max = quantity.max;
            if (quantity.approximate !== undefined) alternativeQuantity.approximate = quantity.approximate;
            if (firstWordLower && SINGULAR_CONTAINER_TOKENS.has(firstWordLower)) {
                quantity = {
                    raw: "1",
                    value: 1,
                    approximate: false,
                };
            }
            unit = firstUnit;
            ingredientFragment = words.slice(1).join(" ");
        }
    }
    if (lead?.ingredientForms?.length && ingredientFragment) {
        const normalizedBase = singularizeLastWord(ingredientFragment);
        if (!unit) unit = normalizedBase;
        ingredientFragment = `${normalizedBase} ${lead.ingredientForms.join(" and ")}`;
    }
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

        if (!unit && words.length > 1) {
            const secondWord = words[1];
            const secondAsUnit = secondWord ? canonicalizeUnit(secondWord) : undefined;
            if (secondAsUnit && firstWord && UNIT_PREFIX_WORDS.has(firstWord.toLowerCase())) {
                unit = `${firstWord?.toLowerCase() ?? ""} ${secondAsUnit}`.trim();
                ingredientFragment = words.slice(2).join(" ");
            }
        }

        if (!unit && words.length > 1) {
            const lastWord = words[words.length - 1];
            const trailingUnit = lastWord ? canonicalizeUnit(lastWord) : undefined;
            if (trailingUnit) {
                unit = trailingUnit;
                ingredientFragment = words.slice(0, -1).join(" ").trim();
            }
        }
    }
    ingredientFragment = ingredientFragment.replace(/^of\s+/i, "").trim();
    const commentQuantities: AlternativeQuantity[] = [];
    const remainingComments: string[] = [];
    for (const comment of prepSplit.comments) {
        const parsed = parseAlternativeQuantity(comment);
        if (parsed) {
            commentQuantities.push(parsed);
        } else {
            remainingComments.push(comment);
        }
    }

    const result: IngredientTokens = {
        raw,
        normalized: normalizeForLookup(normalized),
        ingredientFragment,
        ingredientPrepHints: prepSplit.ingredientPrepHints,
        prepFragments: prepSplit.prepFragments,
        comments: [...preComments, ...remainingComments],
    };
    if (quantity) result.quantity = quantity;
    if (unit) result.unit = unit;
    if (alternativeQuantity) result.alternativeQuantity = alternativeQuantity;
    const mergedCommentQuantities = [...commentQuantitiesFromLead, ...commentQuantities];
    if (mergedCommentQuantities.length > 0) result.commentQuantities = mergedCommentQuantities;
    if (lead?.ingredientForms) result.ingredientForms = lead.ingredientForms;
    return result;
}
