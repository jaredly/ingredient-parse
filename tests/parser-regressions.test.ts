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
