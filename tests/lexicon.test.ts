import { expect, test } from "@rstest/core";
import { singularizeWord } from "../src/lexicon";

test("singular", () => {
    expect(singularizeWord("mangoes")).toEqual("mango");
});
