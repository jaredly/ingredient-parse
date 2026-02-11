Ingredient names from https://www.kaggle.com/datasets/pranav0198/list-of-various-ingredient-names

jq -r '[.Ingredient[]."English Name"] | sort | unique | join("\n") | .' recipe-ingredient-nutrition-dataset-turkish-english.json > ingredient-names.txt
