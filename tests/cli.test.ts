import { describe, expect, test } from "@rstest/core";
import fs from "fs";
import { textView } from "../src/textView";
import { join } from "path";
import { createIngredientParser } from "../src";

test("food_your_way fixture", async () => {
    const parser = createIngredientParser();
    const lines = fs
        .readFileSync(join(import.meta.dirname, "../data/food_your_way.txt"), "utf-8")
        .split("\n")
        .slice(1)
        .map((line) => line.split(" ::: ")[0]!);
    await expect(lines.map((line) => textView(parser.parseLine(line))).join("\n")).toMatchFileSnapshot("food_your_way.snap");
});
