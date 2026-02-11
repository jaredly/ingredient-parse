import type { IngredientLexicon } from "../lexicon";
import { tokenizeIngredientLine } from "../tokenizer";
import type { ParseCandidate, ParsedIngredient } from "../types";

const CONFIDENCE_RANK: Record<ParsedIngredient["confidence"], number> = {
    high: 3,
    medium: 2,
    low: 1,
};

function deriveConfidence(score: number): ParsedIngredient["confidence"] {
    if (score >= 80) return "high";
    if (score >= 50) return "medium";
    return "low";
}

function splitAlternatives(raw: string): string[] {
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
        const prev = i > 0 ? (raw[i - 1] ?? " ") : " ";
        const next = i + 2 < raw.length ? (raw[i + 2] ?? " ") : " ";
        if (ahead === " or " && /\s/.test(prev) && /\s/.test(next)) {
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

function scoreFromFacts(params: {
    hasQuantity: boolean;
    hasUnit: boolean;
    hasIngredient: boolean;
    hasLexiconMatch: boolean;
    prepCount: number;
}): number {
    let score = 10;
    if (params.hasQuantity) score += 30;
    if (params.hasUnit) score += 20;
    if (params.hasIngredient) score += 20;
    if (params.hasLexiconMatch) score += 25;
    else score -= 15;
    if (params.prepCount > 0) score += 5;
    return Math.max(0, Math.min(100, score));
}

export function parseWithLeadAmount(raw: string, lexicon: IngredientLexicon): ParseCandidate {
    const tokens = tokenizeIngredientLine(raw);
    const parsed = baseParsed(raw, "lead-amount");

    if (tokens.quantity) parsed.quantity = tokens.quantity;
    if (tokens.unit) parsed.unit = tokens.unit;
    if (tokens.ingredientFragment) parsed.ingredient = tokens.ingredientFragment;
    const prep = tokens.prepFragments.join(", ");
    if (prep) parsed.prep = prep;
    parsed.comments = tokens.comments;

    const hasIngredient = Boolean(parsed.ingredient);
    const hasLexiconMatch = hasIngredient ? lexicon.hasMatch(parsed.ingredient ?? "") : false;
    const score = scoreFromFacts({
        hasQuantity: Boolean(parsed.quantity),
        hasUnit: Boolean(parsed.unit),
        hasIngredient,
        hasLexiconMatch,
        prepCount: tokens.prepFragments.length,
    });
    parsed.confidence = deriveConfidence(score);

    return { parsed, score };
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
