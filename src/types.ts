export type Confidence = "high" | "medium" | "low";
export type ConfidenceMode = "legacy" | "rule";

export interface MeasuredQuantity {
    raw: string;
    value?: number;
    min?: number;
    max?: number;
    approximate?: boolean;
    unit: string;
}

export interface Quantity {
    raw: string;
    value?: number;
    min?: number;
    max?: number;
    approximate?: boolean;
    plusQuantities?: MeasuredQuantity[];
}

export interface AlternativeQuantity extends Omit<Quantity, "plusQuantities"> {
    unit?: string;
    plusQuantities?: MeasuredQuantity[];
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
