import { loadLexicon } from "./lexicon";
import { parseIngredientLine } from "./parsers/strategies";
import type { ParsedIngredient } from "./types";

export function createIngredientParser(repoRoot: string): {
  parseLine: (line: string) => ParsedIngredient;
} {
  const lexicon = loadLexicon(repoRoot);
  return {
    parseLine(line: string): ParsedIngredient {
      return parseIngredientLine(line, lexicon);
    },
  };
}

export type { ParsedIngredient, Confidence } from "./types";
