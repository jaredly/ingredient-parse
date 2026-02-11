import type { IngredientLexicon } from "../lexicon";
import { parseLeadingQuantity } from "../normalize";
import { parseAlternativeQuantity, tokenizeIngredientLine } from "../tokenizer";
import type { AlternativeQuantity, ParseCandidate, ParsedIngredient } from "../types";

const CONFIDENCE_RANK: Record<ParsedIngredient["confidence"], number> = {
    high: 3,
    medium: 2,
    low: 1,
};
const ADJECTIVE_OR_HINTS = new Set([
    "fresh",
    "thawed",
    "frozen",
    "dried",
    "chopped",
    "minced",
    "ground",
    "small",
    "medium",
    "large",
    "hot",
    "cold",
    "ripe",
    "firm",
    "soft",
    "light",
    "dark",
    "whole",
    "lean",
]);

function deriveConfidence(score: number): ParsedIngredient["confidence"] {
    if (score >= 80) return "high";
    if (score >= 50) return "medium";
    return "low";
}

function splitAlternatives(raw: string): string[] {
    const hasLeadQuantity = Boolean(parseLeadingQuantity(raw));
    const parts: string[] = [];
    let start = 0;
    let depth = 0;
    for (let i = 0; i < raw.length; i += 1) {
        const ch = raw[i];
        if (ch === "(") {
            depth += 1;
            continue;
        }
        if (ch === ")") {
            depth = Math.max(0, depth - 1);
            continue;
        }
        if (depth !== 0) continue;

        const ahead = raw.slice(i, i + 4).toLowerCase();
        if (ahead === " or ") {
            const leftPart = raw.slice(start, i).trim();
            const rightPart = raw.slice(i + 4).trim();
            if (!leftPart || !rightPart) continue;

            const rightStartsQuantity = Boolean(parseLeadingQuantity(rightPart));
            const listLikeLeft = /(?:,|;)\s*$/.test(leftPart);
            const leftWord = leftPart.split(/\s+/).slice(-1)[0]?.toLowerCase() ?? "";
            const rightWord = rightPart.split(/\s+/)[0]?.toLowerCase() ?? "";
            const adjectiveOrAdjective = ADJECTIVE_OR_HINTS.has(leftWord) && ADJECTIVE_OR_HINTS.has(rightWord);

            const shouldSplit = rightStartsQuantity || listLikeLeft || !hasLeadQuantity;
            if (!shouldSplit || (adjectiveOrAdjective && !rightStartsQuantity)) {
                continue;
            }

            const part = raw.slice(start, i).trim();
            if (part) parts.push(part);
            start = i + 4;
            i += 3;
        }
    }

    const tail = raw.slice(start).trim();
    if (tail) parts.push(tail);
    if (parts.length <= 1) return [raw.trim()];
    return parts;
}

function baseParsed(raw: string, strategy: string): ParsedIngredient {
    return {
        raw,
        comments: [],
        alternatives: [],
        confidence: "low",
        strategy,
    };
}

type Facts = {
    hasQuantity: boolean;
    hasUnit: boolean;
    hasIngredient: boolean;
    hasLexiconMatch: boolean;
    prepCount: number;
    ingredientPrepHintCount: number;
    ingredientWordCount: number;
};
function scoreFromFacts(params: Facts): number {
    let score = 10;
    if (params.hasQuantity) score += 30;
    if (params.hasUnit) score += 20;
    if (params.hasIngredient) score += 20;
    if (params.hasLexiconMatch) score += 25;
    else score -= 15;
    if (params.prepCount > 0) score += 5;
    if (params.ingredientPrepHintCount > 0) score += 8;
    // Count-based ingredients like "2 apples" are often valid without explicit units.
    if (params.hasQuantity && !params.hasUnit && params.hasIngredient && params.prepCount === 0 && params.ingredientWordCount <= 3) {
        score += 10;
    }
    return Math.max(0, Math.min(100, score));
}

function isCountLikeUnit(unit: string | undefined): boolean {
    if (!unit) return false;
    const tail = unit.split(" ").slice(-1)[0] ?? unit;
    return ["package", "can", "jar", "bottle", "bag", "ball", "stick", "clove", "bunch", "sprig", "pinch", "head"].includes(tail);
}

function extractAlternativeQuantity(comments: string[]): { alternativeQuantity?: AlternativeQuantity; remainingComments: string[] } {
    for (let i = 0; i < comments.length; i += 1) {
        const comment = comments[i];
        if (!comment) continue;
        const alt = parseAlternativeQuantity(comment);
        if (!alt) continue;
        return {
            alternativeQuantity: alt,
            remainingComments: comments.filter((_, idx) => idx !== i),
        };
    }
    return {
        remainingComments: comments,
    };
}

export function parseWithLeadAmount(raw: string, lexicon: IngredientLexicon): ParseCandidate & { facts: Facts } {
    const tokens = tokenizeIngredientLine(raw);
    const parsed = baseParsed(raw, "lead-amount");

    if (tokens.quantity) parsed.quantity = tokens.quantity;
    if (tokens.unit) parsed.unit = tokens.unit;
    if (parsed.unit === "dozen" && parsed.quantity) {
        if (parsed.quantity.value !== undefined) {
            parsed.quantity.value = parsed.quantity.value * 12;
        }
        if (parsed.quantity.min !== undefined) {
            parsed.quantity.min = parsed.quantity.min * 12;
        }
        if (parsed.quantity.max !== undefined) {
            parsed.quantity.max = parsed.quantity.max * 12;
        }
        parsed.quantity.raw = `${parsed.quantity.raw} dozen`;
        delete parsed.unit;
    }
    if (tokens.ingredientFragment) parsed.ingredient = tokens.ingredientFragment;
    const prep = tokens.prepFragments.join(", ");
    if (prep) parsed.prep = prep;
    const parsedAltQuantities: AlternativeQuantity[] = [];
    if (tokens.alternativeQuantity) parsedAltQuantities.push(tokens.alternativeQuantity);
    if (tokens.commentQuantities) parsedAltQuantities.push(...tokens.commentQuantities);

    let remainingComments = tokens.comments;
    if (parsedAltQuantities.length === 0) {
        const extracted = extractAlternativeQuantity(tokens.comments);
        if (extracted.alternativeQuantity) parsedAltQuantities.push(extracted.alternativeQuantity);
        remainingComments = extracted.remainingComments;
    }

    parsed.comments = remainingComments;
    if (parsedAltQuantities.length > 0) {
        const firstAlt = parsedAltQuantities[0];
        if (!firstAlt) {
            // no-op
        } else if (tokens.quantity && isCountLikeUnit(parsed.unit)) {
            parsed.unitQuantity = firstAlt;
            const secondAlt = parsedAltQuantities[1];
            if (secondAlt) parsed.alternativeQuantity = secondAlt;
        } else {
            parsed.alternativeQuantity = firstAlt;
        }
    }

    const hasIngredient = Boolean(parsed.ingredient);
    const hasLexiconMatch = hasIngredient ? lexicon.hasMatch(parsed.ingredient ?? "") : false;
    const facts = {
        hasQuantity: Boolean(parsed.quantity),
        hasUnit: Boolean(parsed.unit),
        hasIngredient,
        hasLexiconMatch,
        prepCount: tokens.prepFragments.length,
        ingredientPrepHintCount: tokens.ingredientPrepHints.length,
        ingredientWordCount: (parsed.ingredient ?? "").split(/\s+/).filter(Boolean).length,
    };
    const score = scoreFromFacts(facts);
    parsed.confidence = deriveConfidence(score);

    return { parsed, score, facts };
}

export function parseWithoutLeadAmount(raw: string, lexicon: IngredientLexicon): ParseCandidate {
    const parsed = baseParsed(raw, "free-text");
    const parts = raw.split(",");
    const ingredient = parts[0]?.trim();
    const prep = parts.slice(1).join(", ").trim();
    if (ingredient) parsed.ingredient = ingredient;
    if (prep) parsed.prep = prep;

    const hasIngredient = Boolean(parsed.ingredient);
    const hasLexiconMatch = hasIngredient ? lexicon.hasMatch(parsed.ingredient ?? "") : false;
    const score = scoreFromFacts({
        hasQuantity: false,
        hasUnit: false,
        hasIngredient,
        hasLexiconMatch,
        prepCount: parsed.prep ? 1 : 0,
        ingredientPrepHintCount: 0,
        ingredientWordCount: (parsed.ingredient ?? "").split(/\s+/).filter(Boolean).length,
    });
    parsed.confidence = deriveConfidence(score);
    return { parsed, score };
}

export function parseIngredientLine(raw: string, lexicon: IngredientLexicon): ParsedIngredient {
    const alternatives = splitAlternatives(raw);
    if (alternatives.length > 1) {
        const children = alternatives.map((option) => parseIngredientLine(option, lexicon));
        const best = children.slice().sort((a, b) => CONFIDENCE_RANK[b.confidence] - CONFIDENCE_RANK[a.confidence])[0];
        if (!best) return baseParsed(raw, "alternatives");

        const result: ParsedIngredient = {
            raw,
            comments: best.comments,
            alternatives: children,
            confidence: best.confidence,
            strategy: "alternatives",
        };
        if (best.quantity) result.quantity = best.quantity;
        if (best.alternativeQuantity) result.alternativeQuantity = best.alternativeQuantity;
        if (best.unitQuantity) result.unitQuantity = best.unitQuantity;
        if (best.unit) result.unit = best.unit;
        if (best.ingredient) result.ingredient = best.ingredient;
        if (best.prep) result.prep = best.prep;
        return result;
    }

    const candidates: ParseCandidate[] = [parseWithLeadAmount(raw, lexicon), parseWithoutLeadAmount(raw, lexicon)];

    candidates.sort((a, b) => b.score - a.score);
    if (!candidates[0]) return baseParsed(raw, "none");
    const winner = candidates[0];
    if (!winner) return baseParsed(raw, "none");
    return winner.parsed;
}
