import { test } from "node:test";
import assert from "node:assert/strict";
import { filterRoster } from "../src/filterRoster.js";
import { roster } from "../src/pokemon.js";

function ids(records) {
  return records.map((pokemon) => pokemon.id);
}

test("squ and Water match Squirtle", () => {
  const actual = ids(filterRoster(roster, "squ", "Water"));
  assert.deepStrictEqual(actual, [7]);
});

test("squ and Fire have no match", () => {
  const actual = ids(filterRoster(roster, "squ", "Fire"));
  assert.deepStrictEqual(actual, []);
});

test("search ignores extra spaces and capital letters", () => {
  const actual = ids(filterRoster(roster, "  SQU  ", "All"));
  assert.deepStrictEqual(actual, [7]);
});

test("blank search and All show the full roster", () => {
  const actual = ids(filterRoster(roster, "", "All"));
  assert.deepStrictEqual(actual, [1, 4, 7]);
});
