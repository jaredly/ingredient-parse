import { UNIT_ALIASES } from "./normalize";

const STRIP_WORDS = [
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
    "freshly",
    "halved",
    "lukewarm",
    "trimmed",
    "unpeeled",
    "crushed",
    "rinsed",
    "divided",
    "roughly",
    "finely",
    "sifted",
    "cracked",
    "bruised",
    "bottled",
    "leftover",
    "best-quality",
    "crumbled",
    "spooned",
    "coarsely",
    "thinly",
    "lightly",
    "uncooked",
    "small",
    "medium",
    "large",
    "whole",
    "very",
    "thinly",
    "skinless",
    "boneless",
    "lean",
    "packed",
    "shaved",
    "jarred",
    "julienned",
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
    "assorted",
    "from",
    "scrubbed",
    "quartered",
    "any combination",
    "any color",
    "each",
    "fully-cooked",
    "free-range",
    "fine-quality",
    "fine quality",
    "good quality",
    "good-quality",
    "high-quality",
    "high-quality",
    "highest-quality",
    "highest quality",
    "homemade",
    "top-quality",
    "torn",
    "trans-fat-free",
    "trans-free",
    "imported",
    "good-strength",
    "tops removed",
    "crust removed",
    "crusts removed",
    "tough ends removed",
    "tough ends discarded",
    "tough stems discarded",
    "thick stems discarded",
    "as cold as possible",
    "room temperature",
    "canned",
    "chilled",
    "cubed",
    "cold",
    "leaves removed",
    "ends removed",
    "ends discarded",
    "bottoms removed",
    "tough ends snapped off",
    "ends snapped off",
    "bottoms snapped off",
    "tops snapped off",
    "your favorite",
    "seeds removed",
    "stems removed",
    "in oil",
    "in olive oil",
    "in water",
    "at room temperature",
    "melted",
    "oil drained",
    "drained",
    "softened",
    "or",
    "\\*",
    "\\*\\*",
    "\\*\\*\\*",
    "soaked",
    "prepared",
    "purchased",
    "steamed",
    "store-bought",
    "refrigerated",
    "superpremium",
    "sushi-grade",
    "regular",
    "slender",
    "shredded",
    "reserved",
    "slightly beaten",
    "ripe",
    "room-temperature",
    "premium",
    "overnight",
    "quantity",
    "dissolved in",
];

const rxStart = new RegExp("^((" + STRIP_WORDS.join("|") + ")\\s+)+");
const rxEnd = new RegExp("(\\s+(" + STRIP_WORDS.join("|") + "))+$");
const rx = new RegExp("\\b(" + STRIP_WORDS.join("|") + ")\\b");

export function cleanIngredientName(name: string): string {
    let normalized = name
        .toLowerCase()
        .replace(/\([^)]*\)|\[[^\]]*\]/g, " ")
        // .replace(/[^a-z0-9\s-]/g, " ")
        .replace(/\s+/g, " ")
        .replace(/\*/g, "")
        .trim();
    if (!normalized) return "";

    normalized = normalized.replace(/\b(preferably|as needed|preferrably|preferablly|such as|if|plus)\b.*$/i, "").trim();
    if (!normalized) return "";

    normalized = normalized.replace(rxStart, "").replace(rxEnd, "").trim();
    if (!normalized) return "";
    if (normalized.match(rx)) return "";

    // name will be polluted and it's not obivous how to safely clean
    if (normalized.includes(" or ")) return "";
    if (normalized.match(/[,\/\d<]/)) return "";
    if (normalized.match(/(^|\s)\d+([\sxg-]|$)/)) return "";
    if (normalized.startsWith("x ")) return "";
    if (normalized.match(/\sany\s/)) return "";
    if (normalized.endsWith("-") || normalized.startsWith("-")) return "";

    for (let unit of Object.keys(UNIT_ALIASES)) {
        if (normalized.startsWith(unit + " ")) return "";
    }

    return normalized;
}
