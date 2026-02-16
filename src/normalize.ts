export const UNICODE_FRACTIONS: Record<string, number> = {
    "¼": 1 / 4,
    "½": 1 / 2,
    "¾": 3 / 4,
    "⅐": 1 / 7,
    "⅑": 1 / 9,
    "⅒": 1 / 10,
    "⅓": 1 / 3,
    "⅔": 2 / 3,
    "⅕": 1 / 5,
    "⅖": 2 / 5,
    "⅗": 3 / 5,
    "⅘": 4 / 5,
    "⅙": 1 / 6,
    "⅚": 5 / 6,
    "⅛": 1 / 8,
    "⅜": 3 / 8,
    "⅝": 5 / 8,
    "⅞": 7 / 8,
};

const NUMBER_WORDS: Record<string, number> = {
    a: 1,
    an: 1,
    one: 1,
    two: 2,
    three: 3,
    four: 4,
    five: 5,
    six: 6,
    seven: 7,
    eight: 8,
    nine: 9,
    ten: 10,
    eleven: 11,
    twelve: 12,
};

export const UNIT_ALIASES: Record<string, string> = {
    c: "cup",
    "c.": "cup",
    cup: "cup",
    cups: "cup",
    leaf: "leaf",
    leaves: "leaf",
    stem: "stem",
    stems: "stem",
    loaf: "loaf",
    loaves: "loaf",
    pkt: "packet",
    pkts: "packet",
    "pkt.": "packet",
    "pkts.": "packet",
    packet: "packet",
    packets: "packet",
    cm: "centimeter",
    "cm.": "centimeter",
    spoon: "spoon",
    spoons: "spoon",
    spoonful: "spoon",
    spoonfuls: "spoon",
    strand: "strand",
    strands: "strand",
    recipe: "recipe",
    recipes: "recipe",
    spray: "spray",
    sprays: "spray",
    square: "square",
    squares: "square",
    squeeze: "squeeze",
    squeezes: "squeeze",
    round: "round",
    rounds: "round",
    in: "inch",
    inch: "inch",
    inches: "inch",
    count: "count",
    roll: "roll",
    rolls: "roll",
    sheet: "sheet",
    sheets: "sheet",
    sachet: "sachet",
    sachets: "sachet",
    serving: "serving",
    servings: "serving",
    shake: "shake",
    shakes: "shake",
    dram: "dram",
    "in.": "inch",
    block: "block",
    blocks: "block",
    carton: "carton",
    cartons: "carton",
    tbsp: "tablespoon",
    tbs: "tablespoon",
    "tbs.": "tablespoon",
    "tbsp.": "tablespoon",
    "tbps.": "tablespoon",
    tube: "tube",
    tubes: "tube",
    tin: "tin",
    tins: "tin",
    tbp: "tablespoon",
    tbsb: "tablespoon",
    tbsps: "tablespoon",
    tbps: "tablespoon",
    tbl: "tablespoon",
    tabespoon: "tablespoon",
    "table spoon": "tablespoon",
    "table spoons": "tablespoon",
    tabespoons: "tablespoon",
    tabkespoons: "tablespoon",
    tabelspoon: "tablespoon",
    tabelspoons: "tablespoon",
    tablespoon: "tablespoon",
    tablespoons: "tablespoon",
    "tablespoon.": "tablespoon",
    tsp: "teaspoon",
    tsps: "teaspoon",
    "tsp.": "teaspoon",
    t: "teaspoon",
    "t.": "teaspoon",
    teasoon: "teaspoon",
    teaspooon: "teaspoon",
    teapspoons: "teaspoon",
    teapoon: "teaspoon",
    teapoons: "teaspoon",
    teaspoon: "teaspoon",
    teaspoons: "teaspoon",
    wedge: "wedge",
    wedges: "wedge",
    link: "link",
    links: "link",
    oz: "ounce",
    "oz.": "ounce",
    slice: "slice",
    slices: "slice",
    stalk: "stalk",
    stalks: "stalk",
    ounce: "ounce",
    ounces: "ounce",
    pint: "pint",
    pints: "pint",
    pt: "pint",
    "gal.": "gallon",
    gal: "gallon",
    gallon: "gallon",
    gallons: "gallon",
    scoop: "scoop",
    scoops: "scoop",
    cube: "cube",
    cubes: "cube",
    piece: "piece",
    pieces: "piece",
    jigger: "jigger",
    jiggers: "jigger",
    qt: "quart",
    "qt.": "quart",
    quart: "quart",
    batch: "batch",
    batches: "batch",
    quarts: "quart",
    "quarts.": "quart",
    lb: "pound",
    "lb.": "pound",
    lbs: "pound",
    "lbs.": "pound",
    pound: "pound",
    pounds: "pound",
    pund: "pound",
    punds: "pound",
    g: "gram",
    gm: "gram",
    gram: "gram",
    grams: "gram",
    kg: "kilogram",
    kilo: "kilogram",
    kilogram: "kilogram",
    kilograms: "kilogram",
    ml: "milliliter",
    milliliter: "milliliter",
    milliliters: "milliliter",
    l: "liter",
    liter: "liter",
    liters: "liter",
    pch: "pinch",
    pinch: "pinch",
    pinches: "pinch",
    handful: "handful",
    handfuls: "handful",
    palmful: "palmful",
    palmfuls: "palmful",
    ball: "ball",
    balls: "ball",
    drop: "drop",
    drops: "drop",
    bar: "bar",
    bars: "bars",
    "lg. can": "can",
    can: "can",
    cans: "can",
    pkg: "package",
    "lg. pkg.": "package",
    "pkg.": "package",
    "pkge.": "package",
    "pkges.": "package",
    "pkgs.": "package",
    "pk.": "package",
    package: "package",
    packages: "package",
    bag: "bag",
    bags: "bag",
    bottle: "bottle",
    bottles: "bottle",
    jar: "jar",
    jars: "jar",
    log: "log",
    logs: "log",
    container: "container",
    containers: "container",
    box: "box",
    boxes: "box",
    glass: "glass",
    glasses: "glass",
    stk: "stick",
    stick: "stick",
    sticks: "stick",
    clove: "clove",
    cloves: "clove",
    dozen: "dozen",
    dozens: "dozen",
    bunch: "bunch",
    bunches: "bunch",
    sprig: "sprig",
    sprigs: "sprig",
    quarter: "quarter",
    quarters: "quarter",
    strip: "strip",
    strips: "strip",
    head: "head",
    heads: "head",
    "fl oz": "fluid ounces",
    "fl ounce": "fluid ounces",
    "fl ounces": "fluid ounces",
    "fluid ounce": "fluid ounces",
    "fluid ounces": "fluid ounces",
    "fluid oz": "fluid ounces",
    envelope: "envelope",
    envelopes: "envelope",
    dash: "dash",
    dashes: "dashes",
};

export function normalizeText(input: string): string {
    return (
        input
            // OCR cleanup: "1 12" -> "1 1/2", "1 14" -> "1 1/4", "2 23" -> "2 2/3", "3 34" -> "3 3/4".
            // Do not rewrite when the second token starts a hyphenated size like "14-ounce".
            .replace(/\b(\d+)\s+(12|13|14|23|34)\b(?!\s*-\s*[a-zA-Z])/g, (_, whole: string, fracCode: string) => {
                const fraction =
                    fracCode === "12" ? "1/2" : fracCode === "13" ? "1/3" : fracCode === "14" ? "1/4" : fracCode === "23" ? "2/3" : "3/4";
                return `${whole} ${fraction}`;
            })
            .replace(/(\d)\s*-\s*(\d+\/\d+)/g, "$1 $2")
            .replace(/\b(jars?|cans?|packages?|bottles?)(of)\b/gi, "$1 of")
            .replace(/[‐‑‒–—]/g, "-")
            .replace(/\s+/g, " ")
            .trim()
    );
}

export function normalizeForLookup(input: string): string {
    return input
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function parseFractionToken(token: string): number | undefined {
    if (UNICODE_FRACTIONS[token] !== undefined) {
        return UNICODE_FRACTIONS[token];
    }

    const fractionMatch = token.match(/^(\d+)\/(\d+)$/);
    if (fractionMatch) {
        const numerator = Number(fractionMatch[1]);
        const denominator = Number(fractionMatch[2]);
        if (denominator !== 0) {
            return numerator / denominator;
        }
    }

    if (NUMBER_WORDS[token] !== undefined) {
        return NUMBER_WORDS[token];
    }

    const numeric = Number(token);
    if (Number.isFinite(numeric)) {
        return numeric;
    }

    return undefined;
}

function parseCompactMixedUnicodeFraction(token: string): number | undefined {
    const match = token.match(/^(\d+)([¼½¾⅐⅑⅒⅓⅔⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])$/);
    if (!match) return undefined;
    const wholeRaw = match[1];
    const fracGlyph = match[2];
    if (!wholeRaw || !fracGlyph) return undefined;
    const whole = Number(wholeRaw);
    const fraction = UNICODE_FRACTIONS[fracGlyph];
    if (!Number.isFinite(whole) || fraction === undefined) return undefined;
    return whole + fraction;
}

function parseQuantityChunk(value: string): number | undefined {
    const token = value.trim().toLowerCase();
    if (!token) return undefined;

    const mixed = token.match(/^(\d+)\s+(\d+\/\d+)$/);
    if (mixed) {
        const whole = Number(mixed[1]);
        const frac = parseFractionToken(mixed[2] ?? "");
        if (Number.isFinite(whole) && frac !== undefined) return whole + frac;
    }

    const compactMixed = parseCompactMixedUnicodeFraction(token);
    if (compactMixed !== undefined) return compactMixed;

    return parseFractionToken(token);
}

export function parseLeadingQuantity(fragment: string): {
    raw: string;
    value?: number;
    min?: number;
    max?: number;
    approximate?: boolean | undefined;
    rest: string;
    ingredientForms?: string[];
} | null {
    const input = normalizeText(fragment);
    if (!input) return null;

    const approx = /^(about|approx\.?|approximately)\s+/i;
    let remaining = input;
    let approximate = false;
    if (approx.test(remaining)) {
        remaining = remaining.replace(approx, "");
        approximate = true;
    }

    const ingredientFormMatch = remaining.match(/^(.+?)\s+of\s+(.+)$/i);
    if (ingredientFormMatch?.[1] && ingredientFormMatch[2]) {
        const formSide = ingredientFormMatch[1].trim();
        const parsedForms = formSide
            .split(/\s+and\s+/i)
            .map((part) => part.trim().toLowerCase())
            .filter(Boolean);
        const validForms =
            parsedForms.length > 0 && parsedForms.every((part) => /\b(juice|zest)\b/i.test(part) && /^[a-z-]+(?:\s+[a-z-]+)*$/i.test(part));
        if (validForms) {
            const nested = parseLeadingQuantity(ingredientFormMatch[2]);
            if (!nested) return null;
            return {
                ...nested,
                approximate: approximate || nested.approximate,
                ingredientForms: parsedForms,
            };
        }
    }

    const tokens = remaining.split(" ");
    const t0 = tokens[0]?.toLowerCase() ?? "";
    const t1 = tokens[1]?.toLowerCase() ?? "";
    const t2 = tokens[2]?.toLowerCase() ?? "";
    const t3 = tokens[3]?.toLowerCase() ?? "";

    const compactNumberUnit = t0.match(/^(\d+(?:\.\d+)?)([a-zA-Z.]+)$/);
    if (compactNumberUnit) {
        const value = Number(compactNumberUnit[1]);
        const unitToken = compactNumberUnit[2];
        if (Number.isFinite(value) && unitToken && canonicalizeUnit(unitToken)) {
            return {
                raw: compactNumberUnit[1] ?? t0,
                value,
                approximate,
                rest: [unitToken, ...tokens.slice(1)].join(" ").trim(),
            };
        }
    }

    const compactHyphenNumberUnit = t0.match(/^(\d+(?:\.\d+)?|\d+\/\d+)-([a-zA-Z.]+)$/);
    if (compactHyphenNumberUnit) {
        const quantityRaw = compactHyphenNumberUnit[1] ?? "";
        const numeric = Number(quantityRaw);
        const value = Number.isFinite(numeric) ? numeric : parseFractionToken(quantityRaw);
        const unitToken = compactHyphenNumberUnit[2];
        if (value !== undefined && unitToken && canonicalizeUnit(unitToken)) {
            return {
                raw: compactHyphenNumberUnit[1] ?? t0,
                value,
                approximate,
                rest: [unitToken, ...tokens.slice(1)].join(" ").trim(),
            };
        }
    }

    const mixedRange = remaining.match(
        /^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?|\d+[¼½¾⅐⅑⅒⅓⅔⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])\s*-\s*(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?|\d+[¼½¾⅐⅑⅒⅓⅔⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])(?:\s+|$)(.*)$/,
    );
    if (mixedRange) {
        const leftRaw = mixedRange[1] ?? "";
        const rightRaw = mixedRange[2] ?? "";
        const left = parseQuantityChunk(leftRaw);
        const right = parseQuantityChunk(rightRaw);
        if (left !== undefined && right !== undefined) {
            return {
                raw: `${leftRaw}-${rightRaw}`,
                min: left,
                max: right,
                approximate,
                rest: (mixedRange[3] ?? "").trim(),
            };
        }
    }

    const mixedToRange = remaining.match(
        /^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?|\d+[¼½¾⅐⅑⅒⅓⅔⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])\s+to\s+(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?|\d+[¼½¾⅐⅑⅒⅓⅔⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])(?:\s+|$)(.*)$/i,
    );
    if (mixedToRange) {
        const leftRaw = mixedToRange[1] ?? "";
        const rightRaw = mixedToRange[2] ?? "";
        const left = parseQuantityChunk(leftRaw);
        const right = parseQuantityChunk(rightRaw);
        if (left !== undefined && right !== undefined) {
            return {
                raw: `${leftRaw} to ${rightRaw}`,
                min: left,
                max: right,
                approximate,
                rest: (mixedToRange[3] ?? "").trim(),
            };
        }
    }

    const rangeInToken = t0.match(/^(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)$/);
    if (rangeInToken) {
        const min = Number(rangeInToken[1]);
        const max = Number(rangeInToken[2]);
        const raw = t0;
        return {
            raw,
            min,
            max,
            approximate,
            rest: tokens.slice(1).join(" ").trim(),
        };
    }

    const t0Numeric = Number(t0);
    const t2Numeric = Number(t2);
    if (Number.isFinite(t0Numeric) && t1 === "to" && Number.isFinite(t2Numeric)) {
        const fractionalTail = parseFractionToken(t3);
        if (fractionalTail !== undefined && fractionalTail < 1) {
            return {
                raw: `${tokens[0]} ${tokens[1]} ${tokens[2]} ${tokens[3]}`,
                min: t0Numeric,
                max: t2Numeric + fractionalTail,
                approximate,
                rest: tokens.slice(4).join(" ").trim(),
            };
        }
        return {
            raw: `${tokens[0]} ${tokens[1]} ${tokens[2]}`,
            min: t0Numeric,
            max: t2Numeric,
            approximate,
            rest: tokens.slice(3).join(" ").trim(),
        };
    }

    const dashFraction = t0.match(/^(\d+)\s*-\s*(\d+\/\d+)$/);
    if (dashFraction) {
        const [, leftRaw, rightRaw] = dashFraction;
        if (!leftRaw || !rightRaw) return null;
        const left = Number(leftRaw);
        const right = parseFractionToken(rightRaw);
        if (right !== undefined) {
            return {
                raw: t0,
                value: left + right,
                approximate,
                rest: tokens.slice(1).join(" ").trim(),
            };
        }
    }

    const v0 = parseFractionToken(t0);
    const v1 = parseFractionToken(t1);
    const compactMixed0 = parseCompactMixedUnicodeFraction(t0);

    if (compactMixed0 !== undefined) {
        return {
            raw: t0,
            value: compactMixed0,
            approximate,
            rest: tokens.slice(1).join(" ").trim(),
        };
    }

    if (v0 !== undefined && Number.isInteger(v0) && v1 !== undefined && v1 < 1) {
        return {
            raw: `${tokens[0]} ${tokens[1]}`,
            value: v0 + v1,
            approximate,
            rest: tokens.slice(2).join(" ").trim(),
        };
    }

    if (v0 !== undefined) {
        return {
            raw: t0,
            value: v0,
            approximate,
            rest: tokens.slice(1).join(" ").trim(),
        };
    }

    return null;
}

export function canonicalizeUnit(token: string): string | undefined {
    return canonicalizeUnitPhrase(token);
}

export function canonicalizeUnitPhrase(phrase: string): string | undefined {
    const key = phrase
        .toLowerCase()
        .replace(/[^a-z0-9.\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    if (!key) return undefined;
    return UNIT_ALIASES[key] ?? UNIT_ALIASES[key.replace(/\./g, "").trim()];
}

export function consumeLeadingUnit(tokens: string[]): { unit: string; consumed: number } | undefined {
    if (tokens.length === 0) return undefined;
    const maxWidth = Math.min(3, tokens.length);
    for (let width = maxWidth; width >= 1; width -= 1) {
        const phraseTokens = tokens.slice(0, width);
        if (width > 1 && phraseTokens.some((token) => !/[a-z0-9]/i.test(token))) {
            continue;
        }
        const phrase = phraseTokens.join(" ");
        const unit = canonicalizeUnitPhrase(phrase);
        if (unit) return { unit, consumed: width };
    }
    return undefined;
}
