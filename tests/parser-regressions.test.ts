import { expect, test } from "@rstest/core";
import { createIngredientParser } from "../src";

test("keeps adjective-led comma chain in ingredient text", () => {
    const parser = createIngredientParser();
    const parsed = parser.parseLine("8 cups peeled, cored and chopped pears");

    expect(parsed.ingredient).toBe("peeled, cored and chopped pears");
    expect(parsed.prep).toBeUndefined();
});

test("keeps adjective chain when comma precedes conjunction", () => {
    const parser = createIngredientParser();
    const parsed = parser.parseLine("8 cups peeled, cored, and chopped pears");

    expect(parsed.ingredient).toBe("peeled, cored, and chopped pears");
    expect(parsed.prep).toBeUndefined();
});

test("keeps adjective chain when comma precedes conjunction", () => {
    const parser = createIngredientParser();
    const parsed = parser.parseLine("8 cups peeled, cored, and chopped pears");

    expect(parsed.ingredient).toBe("peeled, cored, and chopped pears");
    expect(parsed.prep).toBeUndefined();
});

test("keeps adjective chain when comma precedes conjunction", () => {
    const parser = createIngredientParser({ confidenceMode: "rule" });
    const parsed = parser.parseLine("8 cups peeled, cored, and chopped pears");

    expect(parsed.ingredient).toBe("peeled, cored, and chopped pears");
    expect(parsed.prep).toBeUndefined();
    expect(parsed.strategy).toBe("lead-amount");
});

test("keeps descriptor + noun phrase around comma in ingredient", () => {
    const parser = createIngredientParser({ confidenceMode: "rule" });
    const parsed = parser.parseLine("1 (10 pound) fully-cooked, bone-in ham");

    expect(parsed.ingredient).toBe("fully-cooked, bone-in ham");
    expect(parsed.prep).toBeUndefined();
});

test("keeps prep adjective chain until ingredient noun appears", () => {
    const parser = createIngredientParser({ confidenceMode: "rule" });
    const parsed = parser.parseLine("5 cups peeled, cubed, and seeded watermelon");

    expect(parsed.ingredient).toBe("peeled, cubed, and seeded watermelon");
    expect(parsed.prep).toBeUndefined();
});

test("does not merge prep adjective once ingredient noun is already present", () => {
    const parser = createIngredientParser({ confidenceMode: "rule" });
    const parsed = parser.parseLine("1/2 cup unsalted butter, cubed");

    expect(parsed.ingredient).toBe("unsalted butter");
    expect(parsed.prep).toBe("cubed");
});

test("ignores standalone x multiplier token after quantity", () => {
    const parser = createIngredientParser({ confidenceMode: "rule" });
    const parsed = parser.parseLine("4 x large eggs");

    expect(parsed.quantity?.value).toBe(4);
    expect(parsed.ingredient).toBe("large eggs");
});

test("parses compact leading number+unit token", () => {
    const parser = createIngredientParser({ confidenceMode: "rule" });
    const parsed = parser.parseLine("500g pumpkin");

    expect(parsed.quantity?.value).toBe(500);
    expect(parsed.unit).toBe("gram");
    expect(parsed.ingredient).toBe("pumpkin");
});

test("parses compact leading ml token", () => {
    const parser = createIngredientParser({ confidenceMode: "rule" });
    const parsed = parser.parseLine("50ml oil");

    expect(parsed.quantity?.value).toBe(50);
    expect(parsed.unit).toBe("milliliter");
    expect(parsed.ingredient).toBe("oil");
});

test("parses mixed-fraction hyphen range quantities", () => {
    const parser = createIngredientParser({ confidenceMode: "rule" });
    const parsed = parser.parseLine("1 1/2-1 3/4 cups powdered sugar, sifted");

    expect(parsed.quantity?.min).toBe(1.5);
    expect(parsed.quantity?.max).toBe(1.75);
    expect(parsed.unit).toBe("cup");
    expect(parsed.ingredient).toBe("powdered sugar");
    expect(parsed.prep).toBe("sifted");
});

test("parses mixed-fraction to range quantities", () => {
    const parser = createIngredientParser({ confidenceMode: "rule" });
    const parsed = parser.parseLine("1 1/2 to 1 3/4 cups powdered sugar, sifted");

    expect(parsed.quantity?.min).toBe(1.5);
    expect(parsed.quantity?.max).toBe(1.75);
    expect(parsed.unit).toBe("cup");
    expect(parsed.ingredient).toBe("powdered sugar");
    expect(parsed.prep).toBe("sifted");
});

test("parses plus quantity when using + symbol", () => {
    const parser = createIngredientParser({ confidenceMode: "rule" });
    const parsed = parser.parseLine("1 tbsp + 1 teaspoon Sugar");

    expect(parsed.quantity?.value).toBe(1);
    expect(parsed.unit).toBe("tablespoon");
    expect(parsed.quantity?.plusQuantities?.[0]?.value).toBe(1);
    expect(parsed.quantity?.plusQuantities?.[0]?.unit).toBe("teaspoon");
    expect(parsed.ingredient).toBe("Sugar");
});

test("normalizes OCR-style 14/23/34 after whole number into fractions", () => {
    const parser = createIngredientParser({ confidenceMode: "rule" });

    const h = parser.parseLine("1 12 cups cereal");
    const a = parser.parseLine("1 14 cups sugar");
    const b = parser.parseLine("2 23 cups flour");
    const c = parser.parseLine("3 34 cups milk");

    expect(h.quantity?.value).toBe(1.5);
    expect(h.unit).toBe("cup");
    expect(a.quantity?.value).toBe(1.25);
    expect(a.unit).toBe("cup");
    expect(b.quantity?.value).toBeCloseTo(2 + 2 / 3, 6);
    expect(b.unit).toBe("cup");
    expect(c.quantity?.value).toBe(3.75);
    expect(c.unit).toBe("cup");
});

test("does not rewrite size token before hyphenated unit suffix", () => {
    const parser = createIngredientParser({ confidenceMode: "rule" });
    const parsed = parser.parseLine("1 14-ounce can tomatoes");

    expect(parsed.quantity?.value).toBe(1);
    expect(parsed.unit).toBe("can");
    expect(parsed.unitQuantity?.value).toBe(14);
    expect(parsed.unitQuantity?.unit).toBe("ounce");
    expect(parsed.ingredient).toBe("tomatoes");
});

test("treats drained comma tail as prep", () => {
    const parser = createIngredientParser();
    const parsed = parser.parseLine("1 (20 ounce) can crushed pineapple, drained");

    expect(parsed.ingredient).toBe("crushed pineapple");
    expect(parsed.prep).toBe("drained");
});

test("keeps adjective-led comma chain for pistachios as ingredient text", () => {
    const parser = createIngredientParser();
    const parsed = parser.parseLine("2 tablespoons unsalted, shelled raw pistachios");

    expect(parsed.ingredient).toBe("unsalted, shelled raw pistachios");
    expect(parsed.prep).toBeUndefined();
});

test("treats mango comma tail as prep", () => {
    const parser = createIngredientParser();
    const parsed = parser.parseLine("1 large mango, peeled and pitted");

    expect(parsed.ingredient).toBe("large mango");
    expect(parsed.prep).toBe("peeled and pitted");
});

test("keeps comma-separated ripeness adjectives with ingredient", () => {
    const parser = createIngredientParser();
    const parsed = parser.parseLine("1 firm, ripe mango");

    expect(parsed.ingredient).toBe("firm, ripe mango");
    expect(parsed.prep).toBeUndefined();
});

test("keeps comma-separated ripeness adjectives with ingredient - rule", () => {
    const parser = createIngredientParser({ confidenceMode: "rule" });
    const parsed = parser.parseLine("1 firm, ripe mango");

    expect(parsed.ingredient).toBe("firm, ripe mango");
    expect(parsed.prep).toBeUndefined();
});

test("rule confidence mode applies requested quantity/lexicon logic", () => {
    const parser = createIngredientParser({ confidenceMode: "rule" });

    expect(parser.parseLine("apples").confidence).toBe("high");
    expect(parser.parseLine("blorb").confidence).toBe("low");
    expect(parser.parseLine("2 apples").confidence).toBe("high");
    expect(parser.parseLine("3 blorb").confidence).toBe("medium");
    expect(parser.parseLine("1").confidence).toBe("low");
});

test("parser constructor confidenceMode overrides env mode", () => {
    const parser = createIngredientParser({ confidenceMode: "rule" });
    expect(parser.parseLine("3 blorb").confidence).toBe("medium");
});

test("does not split commas inside parentheses into prep", () => {
    const parser = createIngredientParser({ confidenceMode: "rule" });
    const parsed = parser.parseLine("Nuts (walnuts, Pecans, Or Almonds Work Best!)");

    expect(parsed.ingredient).toBe("Nuts");
    expect(parsed.comments).toContain("walnuts, Pecans, Or Almonds Work Best!");
    expect(parsed.prep).toBeUndefined();
});

test("rewrites juice of 1 lemon into lemon juice with count quantity", () => {
    const parser = createIngredientParser({ confidenceMode: "rule" });
    const parsed = parser.parseLine("juice of 1 lemon");

    expect(parsed.quantity?.value).toBe(1);
    expect(parsed.unit).toBe("lemon");
    expect(parsed.ingredient).toBe("lemon juice");
});

test("rewrites juice of 1/2 lemon into lemon juice with fractional count quantity", () => {
    const parser = createIngredientParser({ confidenceMode: "rule" });
    const parsed = parser.parseLine("juice of 1/2 lemon");

    expect(parsed.quantity?.value).toBe(0.5);
    expect(parsed.unit).toBe("lemon");
    expect(parsed.ingredient).toBe("lemon juice");
});

test("rewrites zest of 1 lemon into lemon zest with count quantity", () => {
    const parser = createIngredientParser({ confidenceMode: "rule" });
    const parsed = parser.parseLine("zest of 1 lemon");

    expect(parsed.quantity?.value).toBe(1);
    expect(parsed.unit).toBe("lemon");
    expect(parsed.ingredient).toBe("lemon zest");
});

test("keeps prep tail when rewriting juice of 1 lemon, divided", () => {
    const parser = createIngredientParser({ confidenceMode: "rule" });
    const parsed = parser.parseLine("juice of 1 lemon, divided");

    expect(parsed.quantity?.value).toBe(1);
    expect(parsed.unit).toBe("lemon");
    expect(parsed.ingredient).toBe("lemon juice");
    expect(parsed.prep).toBe("divided");
});

test("rewrites zest and juice of 1 lemon into lemon zest and juice with count quantity", () => {
    const parser = createIngredientParser({ confidenceMode: "rule" });
    const parsed = parser.parseLine("zest and juice of 1 lemon");

    expect(parsed.quantity?.value).toBe(1);
    expect(parsed.unit).toBe("lemon");
    expect(parsed.ingredient).toBe("lemon zest and juice");
});

test("rewrites zest and fresh juice of 1 lemon with modifier preserved", () => {
    const parser = createIngredientParser({ confidenceMode: "rule" });
    const parsed = parser.parseLine("zest and fresh juice of 1 lemon");

    expect(parsed.quantity?.value).toBe(1);
    expect(parsed.unit).toBe("lemon");
    expect(parsed.ingredient).toBe("lemon zest and fresh juice");
});

test("parses 1-inch piece of fresh ginger as piece unit with inch unitQuantity", () => {
    const parser = createIngredientParser({ confidenceMode: "rule" });
    const parsed = parser.parseLine("1-inch piece of fresh ginger");

    expect(parsed.quantity?.value).toBe(1);
    expect(parsed.unit).toBe("piece");
    expect(parsed.unitQuantity?.value).toBe(1);
    expect(parsed.unitQuantity?.unit).toBe("inch");
    expect(parsed.ingredient).toBe("fresh ginger");
});

test("treats 2 inch piece of fresh ginger as one piece with 2-inch unitQuantity", () => {
    const parser = createIngredientParser({ confidenceMode: "rule" });
    const parsed = parser.parseLine("2 inch piece of fresh ginger");

    expect(parsed.quantity?.value).toBe(1);
    expect(parsed.unit).toBe("piece");
    expect(parsed.unitQuantity?.value).toBe(2);
    expect(parsed.unitQuantity?.unit).toBe("inch");
    expect(parsed.ingredient).toBe("fresh ginger");
});

test("parses 1 2 inch piece of ginger as one piece with 2-inch unitQuantity", () => {
    const parser = createIngredientParser({ confidenceMode: "rule" });
    const parsed = parser.parseLine("1 2 inch piece of ginger");

    expect(parsed.quantity?.value).toBe(1);
    expect(parsed.unit).toBe("piece");
    expect(parsed.unitQuantity?.value).toBe(2);
    expect(parsed.unitQuantity?.unit).toBe("inch");
    expect(parsed.ingredient).toBe("ginger");
});
