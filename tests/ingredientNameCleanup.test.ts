import { describe, expect, test } from "@rstest/core";
import { cleanIngredientName } from "../src/ingredientNameCleanup";

describe("cleanIngredientName", () => {
    test("drops suffix after such as", () => {
        expect(cleanIngredientName("blond chocolate such as dulcey")).toBe("blond chocolate");
        expect(cleanIngredientName("chocolate hazelnut spread such as nutella")).toBe("chocolate hazelnut spread");
    });

    test("drops suffix after plus", () => {
        expect(cleanIngredientName("vegetable oil plus additional")).toBe("vegetable oil");
        expect(cleanIngredientName("vegetable oil plus more for frying")).toBe("vegetable oil");
    });

    test("drops suffix after if", () => {
        expect(cleanIngredientName("baking soda if using")).toBe("baking soda");
    });

    test("drops suffix after preferably including misspelling", () => {
        expect(cleanIngredientName("cherry tomatoes preferably on the vine")).toBe("cherry tomatoes");
        expect(cleanIngredientName("cherry tomatoes preferrably on the vine")).toBe("cherry tomatoes");
    });

    test("strips trailing prep phrases", () => {
        expect(cleanIngredientName("asparagus cut into 1 2 pieces")).toBe("asparagus");
        expect(cleanIngredientName("asparagus shaved lengthwise into ribbons with a vegetable peeler")).toBe("asparagus");
        expect(cleanIngredientName("chicken cutlets pounded to 1 4-inch thickness")).toBe("chicken cutlets");
    });

    test("preserves meaningful ingredient alternatives when not in stop phrases", () => {
        expect(cleanIngredientName("valrhona chocolate pearls or malted milk balls")).toBe("valrhona chocolate pearls or malted milk balls");
    });
});
