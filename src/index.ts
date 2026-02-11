import { loadLexicon } from "./lexicon";
import { parseIngredientLine } from "./parsers/strategies";
import type { ConfidenceMode, ParsedIngredient } from "./types";

export const lexicon = loadLexicon();

export function createIngredientParser(options?: { confidenceMode?: ConfidenceMode }): {
    parseLine: (line: string) => ParsedIngredient;
} {
    const confidenceMode = options?.confidenceMode ?? "rule";
    return {
        parseLine(line: string): ParsedIngredient {
            return parseIngredientLine(line, lexicon, confidenceMode);
        },
    };
}

export type { ParsedIngredient, Confidence, ConfidenceMode } from "./types";
