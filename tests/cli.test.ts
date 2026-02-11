import { describe, expect, test } from "@rstest/core";
import fs from "fs";
import { textView } from "../src/textView";
import { join } from "path";
import { createIngredientParser } from "../src";
import { calculateIngredientsList } from "../src/showIngredientsList";

test("food_your_way fixture", async () => {
    const parser = createIngredientParser();
    const recipes: number[][] = [];
    const lines = fs
        .readFileSync(join(import.meta.dirname, "../data/food_your_way.txt"), "utf-8")
        .split("\n")
        .slice(1)
        .filter(Boolean)
        .map((line) => {
            const [ing, ids] = line.split(" ::: ");
            recipes.push(ids!.split(" ").map((n) => Number(n)));
            return ing!;
        });
    const parsed = lines.map((line) => parser.parseLine(line));
    await expect(parsed.map(textView).join("\n")).toMatchFileSnapshot("food_your_way.snap");
    const ing = calculateIngredientsList(parsed, recipes);
    await expect(ing.summary).toMatchFileSnapshot("food_your_way_ingredients.snap");
    await expect(ing.rej.join("\n")).toMatchFileSnapshot("food_your_way_rejected.snap");
});
