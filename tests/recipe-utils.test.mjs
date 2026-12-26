import test from "node:test";
import assert from "node:assert/strict";

import {
  buildSearchUrl,
  extractIngredients,
  formatMealTitle,
} from "../src/recipe-utils.mjs";

test("buildSearchUrl maps every search mode to its TheMealDB endpoint", () => {
  const cases = [
    [1, "s", "pasta", "search.php"],
    [2, "f", "b", "search.php"],
    [4, "i", "chicken", "filter.php"],
    [5, "a", "Canadian", "filter.php"],
    [6, "c", "Seafood", "filter.php"],
  ];

  for (const [mode, parameter, query, endpoint] of cases) {
    const url = new URL(buildSearchUrl(mode, query));
    assert.equal(url.pathname, `/api/json/v1/1/${endpoint}`);
    assert.equal(url.searchParams.get(parameter), query);
  }

  const randomUrl = new URL(buildSearchUrl(3));
  assert.equal(randomUrl.pathname, "/api/json/v1/1/random.php");
  assert.equal(randomUrl.search, "");
});

test("buildSearchUrl encodes query values and trims surrounding whitespace", () => {
  const url = new URL(buildSearchUrl(1, "  chicken & rice  "));
  assert.equal(url.searchParams.get("s"), "chicken & rice");
});

test("letter search requires exactly one English letter", () => {
  assert.equal(new URL(buildSearchUrl(2, "B")).searchParams.get("f"), "b");
  assert.throws(() => buildSearchUrl(2, "ab"), /one English letter/);
  assert.throws(() => buildSearchUrl(2, "1"), /one English letter/);
});

test("unknown search modes fail instead of silently constructing a URL", () => {
  assert.throws(() => buildSearchUrl(0, "test"), /Choose a search mode/);
  assert.throws(() => buildSearchUrl(7, "test"), /Choose a search mode/);
});

test("extractIngredients skips empty entries and keeps matching measures", () => {
  const meal = {
    strIngredient1: "Chicken",
    strMeasure1: " 500 g ",
    strIngredient2: " ",
    strMeasure2: "1 cup",
    strIngredient3: "Rice",
    strMeasure3: "2 cups",
    strIngredient20: "Salt",
    strMeasure20: "",
  };

  assert.deepEqual(extractIngredients(meal), [
    { ingredient: "Chicken", measure: "500 g", label: "Chicken - 500 g" },
    { ingredient: "Rice", measure: "2 cups", label: "Rice - 2 cups" },
    { ingredient: "Salt", measure: "", label: "Salt" },
  ]);
});

test("extractIngredients safely handles missing or invalid values", () => {
  assert.deepEqual(extractIngredients(null), []);
  assert.deepEqual(extractIngredients("not a meal"), []);
  assert.deepEqual(extractIngredients({}), []);
});

test("formatMealTitle truncates long titles with a three-dot suffix", () => {
  assert.equal(formatMealTitle("A short meal"), "A short meal");
  assert.equal(formatMealTitle("ABCDEFGHIJKLMNOPQRSTUVWXYZ12345678"), "ABCDEFGHIJKLMNOPQRSTUVWXYZ1...");
  assert.equal(formatMealTitle("", 30), "Untitled recipe");
  assert.throws(() => formatMealTitle("Example", 3), RangeError);
});
