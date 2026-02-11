import { loadLexicon } from "./lexicon";
import { parseIngredientLine } from "./parsers/strategies";
import type { ParsedIngredient } from "./types";

export const lexicon = loadLexicon();

export function createIngredientParser(): {
    parseLine: (line: string) => ParsedIngredient;
} {
    return {
        parseLine(line: string): ParsedIngredient {
            return parseIngredientLine(line, lexicon);
        },
    };
}

export type { ParsedIngredient, Confidence } from "./types";
