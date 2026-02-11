const STRIP_WORDS = new Set([
    "fresh",
    "thawed",
    "frozen",
    "dried",
    "chopped",
    "minced",
    "diced",
    "sliced",
    "grated",
    "peeled",
    "seeded",
    "halved",
    "trimmed",
    "crushed",
    "rinsed",
    "divided",
    "roughly",
    "finely",
    "coarsely",
    "thinly",
    "lightly",
    "small",
    "medium",
    "large",
    "whole",
    "skinless",
    "boneless",
    "lean",
    "packed",
    "shaved",
    "lengthwise",
    "crosswise",
    "ribbon",
    "ribbons",
    "pieces",
    "piece",
    "using",
    "cut",
    "into",
    "to",
    "inch",
    "inches",
    "with",
    "a",
    "an",
    "the",
    "for",
    "and",
    "on",
    "of",
]);

export function cleanIngredientName(name: string): string {
    let normalized = name
        .toLowerCase()
        .replace(/\([^)]*\)|\[[^\]]*\]/g, " ")
        .replace(/[^a-z0-9\s-]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    if (!normalized) return "";

    normalized = normalized.replace(/\b(preferably|preferrably|preferablly|such as|if|plus)\b.*$/i, "").trim();
    if (!normalized) return "";

    normalized = normalized
        .replace(/\bpounded\b.*$/i, "")
        .replace(/\bcut\b.*$/i, "")
        .replace(/\bshaved\b.*$/i, "")
        .replace(/\bto\b.*$/i, "")
        .replace(/\bwith\b.*$/i, "")
        .trim();
    if (!normalized) return "";

    return normalized
        .split(" ")
        .filter((word) => word && !STRIP_WORDS.has(word))
        .join(" ")
        .trim();
}
