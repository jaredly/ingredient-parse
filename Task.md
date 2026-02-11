In this repo we have several datasets of ingredients. Our job is to come up with a parser that does the best job on the most ingredients.
Ideally we should avoid lots of convoluted conditionals. Much better is to make a tokenizer to tokenize the text, and then have a variety of "parsers" each of which represent different ways that people write ingredients lines. Each parser should report a confidence level (could just be "strong/weak" or "valid/invalid"), so we can decide which result to choose.

I think it will make sense to hard-code a list of "ingredient words/phrases" to use to improve tokenization. We've got `IngredientList.csv` and `ingredient-names.txt` as a start.

Here's a sample of the kinds of things we'll be parsing:

```
6 ounces fresh tomatillos - husked, rinsed, and halved
1 tablespoon chili powder
⅔ large pineapple - peeled, cored, and chopped into small chunks
1 pinch salt to taste
2 cups bread flour
¼ cup blueberries
¼ cup toasted slivered almonds (Optional)
¼ cup quick-cooking oats
3 clementine oranges, quartered
1 cup pomegranate juice
1 ⅞ cups white sugar
1 cup margarine, melted
3 tablespoons pomegranate seeds
3 cups confectioners' sugar
1 large yellow onion, cut into thin slices
¼ cup light brown sugar
1 tablespoon mustard seed
1 cup thinly sliced fresh basil leaves
2 drops yellow food coloring
2 cups orange juice
1 (10 ounce) package round angel food cake, cut into 3 layers, Seasonal berries
3 cinnamon sticks
2 mangos, peeled, seeded and chopped
3 skinless, boneless chicken breast halves
12 bite-size chunks fresh pineapple
2 cups fresh peaches - peeled, pitted, and sliced
2 teaspoons vanilla extract
1 pinch salt and ground black pepper to taste
¾ cup vanilla yogurt
2 (12 ounce) packages oyster crackers (small, round "soup" crackers)
marzipan, leaves to decorate
1 lime, cut into 4th 's
1 1/2 pounds whole-milk ricotta (best if purchased in bulk from an Italian grocery or a specialty cheese store)
2 c. thawed COOL WHIP Whipped Topping
2 c. Diced day-old French bread
vinegar, enough to cover half way
6 tablespoons bourbon divided
14 cup plus 2 tbl sugar
1- 1/2 cup Stout Beer (I Used Guinness)
3/4 pound lean ground pork
2 pounds Cube Steak
1 tablespoon Herbamare herb seasoning salt (or to taste)
2 Tablespoons Pecans, Roughly Chopped
One 15-ounce can pumpkin puree (1 3/4 cups)
4 large artichokes, stems cut off
12 cup margarine (Earth Balance)
2 (10 ounce) packages frozen spinach, thawed and liquid squeezed out
3 tablespoons finely chopped fresh chives
3/4 cup finely diced candied ginger
7 cups corn flakes, crushed to 1 3/4 cups
1 yellow onion, finely grated
flour or masa harina
1 cup shredded cheddar cheese, divided into two half cups
About 1 tablespoon orange liqueur
1 whole Eggplant, Sliced Into 8 To 10 1/4 Inch Slices
2 teaspoons wasabi, sauce
3 Tbs. prepared horseradish
1 14 cups buttermilk (approximately)
23 cup daiquiri mix strawberry, strawberry, thawed
50 ml (1.8fl oz) Rapeseed oil
1 lb chicken breast halve, skinned, boned, and cut into strips
1 cup heavy cream or 1 cup half-and-half or 1 cup milk
2 kaiser rolls, split horizontally
1 lb rye bread, freshly made
2 (25 1/2 ounce) jarsof your favorite spaghetti sauce
2 teaspoons jalapeno pepper seeds and stem removed
1 large celery rib, sliced 1/4 inch thick
1 pinch fresh thyme, finely chopped
3 tomatoes, peeled and pureed
1/4 cup diced candied citron
1 cup kalamata olive, pitted and sliced
200 ml Orange juice, (7 fl. ounce.)
```
