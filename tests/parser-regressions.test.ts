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
