Can I merge ingredients.txt and ingredients.json?
Maybe take all of the variants from ingredients.json and merge them with ingredients.txt

At some point I might want the json too, but maybe not just yet

---

Q: do we need density measurements? Is that just a fun trick?
Can we just get away with using the king arthur list? https://www.kingarthurbaking.com/learn/ingredient-weight-chart
A: yeah that's plenty. We could also have some fun with the fooddata, but not immediately.

Really, the ingredient parsing is more important.

Next step:

output ingredients by # recipes it shows up in
// nope also, if a multi-word ingredient is a prefix of another, then use it (hmmmm maybe not, like "sheep milk" vs "sheep milk feta cheese" is definitely different)
if they differ by a `-ed` or `-s`, they are the same

I want ... a database? maybe.
OH what I'll do:
-> include a single example

Ok what do we have:

- 100 ingredients gets us 25% of all ingredients lines
- 1000 ingredients gets us 50%
- 3000 ingredients gets us 67%
- 18000 ingredients gets us 81%

---

Producing a "top N most common ingredients"

1. [recipe-compare] take the recipe1m dataset, in recipe-compare, and grab all of the raw ingredients lines
   - recipe1m/dataset.zip -> data/recipe1m.txt
2. [ingredient-parse] `bun src/cli.ts --file data/recipe1m.txt --ingredients-list --out ingredients/recipe1m.txt`
   - data/recipe1m.txt -> ingredients/recipe1m.txt
3. [ingredient-parse] `bun bin-ing.ts ingredients/recipe1m.txt` to determine the "most common ingredients" and how many recipes they cover
   - ingredients/recipe1m.txt -> at-least-30.json
4. [recipe-compare] `pnpm ingredients:clean-with-acp -- \
         --input clean-list/at-least-30.txt \
         --out clean-list/cleaned.json \
         --batch-size 20`
   - at-least-30.txt -> clean-list/cleaned.json
5. [recipe-compare] `bun clean-list/fix.ts`
   - clean-list/cleaned.json -> clean-list/ingredients.json
6. [inredient-parse]
   - now we need to ... turn the .json into a .txt file? or not, maybe as json
