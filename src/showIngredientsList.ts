import { writeFileSync } from "node:fs";
import { gatherHighConfidenceIngredients, ingredientNames } from "./gatherHighConfidenceIngredients";
import type { ParsedIngredient } from "./types";

export const calculateIngredientsList = (lines: ParsedIngredient[], recipes: number[][]) => {
    const map = new Map<string, { raw: string; count: number; recipes: Set<number> }>();
    const rej: string[] = [];
    const rejectedRecipes = new Set<number>();
    const recipeIngredientNames = new Map<number, Set<string>>();

    /*
    ok, we want:
    - to know how many recipes have rejected lines

    */
    lines.forEach((line, i) => {
        const names = gatherHighConfidenceIngredients(line);
        if (names.length === 0) {
            rej.push(ingredientNames(line).join(" : ").padEnd(50, " ") + "  " + JSON.stringify(line));
            recipes[i]?.forEach((id) => rejectedRecipes.add(id));
        }
        names.forEach((name) => {
            if (map.has(name)) {
                const current = map.get(name)!;
                recipes[i]?.forEach((id) => current.recipes.add(id));
                current.count++;
            } else map.set(name, { raw: line.raw, count: 1, recipes: new Set(recipes[i]) });
            recipes[i]?.forEach((id) => {
                if (!recipeIngredientNames.has(id)) recipeIngredientNames.set(id, new Set());
                recipeIngredientNames.get(id)!.add(name);
            });
        });
    });

    const sorted = map
        .entries()
        .toArray()
        .sort((a, b) => b[1].count - a[1].count);
    const summary = sorted.map((line) => `${line[1].count.toString().padEnd(5)} ${line[0].padEnd(20, " ")}\t\t${line[1].raw}`).join("\n");

    return { summary, recipeIngredientNames, sorted, rej, rejectedRecipes };
};

export const showIngredientsList = (lines: ParsedIngredient[], recipes: number[][], out?: string) => {
    const { summary, recipeIngredientNames, sorted, rej, rejectedRecipes } = calculateIngredientsList(lines, recipes);

    const first = [10, 100, 1000, 10000];
    const covered = new Set<number>();
    console.log("Total recipes", recipeIngredientNames.size);
    for (let i = 0; i < sorted.length; i++) {
        sorted[i]![1].recipes.forEach((id) => {
            recipeIngredientNames.get(id)!.delete(sorted[i]![0]);
            if (!recipeIngredientNames.get(id)!.size && !rejectedRecipes.has(id)) {
                covered.add(id);
            }
        });
        if (first.includes(i)) {
            console.log(
                `First ${i} ingredients cover ${covered.size} recipes - ${((i * 100) / sorted.length).toFixed(2)}% - ${((covered.size * 100) / recipeIngredientNames.size).toFixed(2)}%`,
            );
            if (out) {
                writeFileSync(out + `.first-${i}.txt`, [...covered].sort().join(" "));
            }
        }
    }

    if (out) {
        writeFileSync(out, summary);
        writeFileSync(out + ".rej", rej.join("\n"));
        console.log(`Rejected Recipes: `, rejectedRecipes.size);
    } else {
        console.log(summary);
    }
};
