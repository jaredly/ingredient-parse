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
