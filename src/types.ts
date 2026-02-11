export type Confidence = "high" | "medium" | "low";

export interface Quantity {
    raw: string;
    value?: number;
    min?: number;
    max?: number;
    approximate?: boolean;
}

export interface AlternativeQuantity extends Quantity {
    unit?: string;
}

export interface ParsedIngredient {
    raw: string;
    quantity?: Quantity;
    alternativeQuantity?: AlternativeQuantity;
    unitQuantity?: AlternativeQuantity;
    unit?: string;
    ingredient?: string;
    prep?: string;
    comments: string[];
    alternatives: ParsedIngredient[];
    confidence: Confidence;
    strategy: string;
}

export interface ParseCandidate {
    parsed: ParsedIngredient;
    score: number;
}
