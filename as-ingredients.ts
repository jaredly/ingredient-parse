import { writeFileSync } from "fs";
import data from "./src/ingredients.json";

writeFileSync(
    "./src/ingredients-vars.txt",
    data
        .map((ingredient) => {
            const parts = [RegExp.escape(ingredient.name)];
            ingredient.variants.sort((a, b) => a.length - b.length);
            const variants = ingredient.variants.filter((name) => {
                const ok = !name.match(new RegExp("\\b(" + parts.join("|") + ")\\b"));
                if (ok) {
                    parts.push(RegExp.escape(name));
                }
                return ok;
            });
            return [ingredient.name, ...variants].join("\n");
        })
        .join("\n\n"),
);
