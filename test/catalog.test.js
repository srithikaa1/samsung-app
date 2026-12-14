import test from "node:test";
import assert from "node:assert/strict";
import { categories, filterProducts, formatPrice, products } from "../src/catalog.js";

test("catalog exposes all storefront categories and products", () => {
  assert.equal(products.length, 8);
  assert.deepEqual(categories, ["All", "Phones", "Wearables", "Tablets", "Audio"]);
});

test("category and search filters narrow products together", () => {
  assert.deepEqual(filterProducts(products, "Phones", "ultra").map(({ id }) => id), ["s25-ultra"]);
  assert.deepEqual(filterProducts(products, "Audio", "buds").map(({ id }) => id), ["buds3-pro"]);
  assert.deepEqual(filterProducts(products, "Tablets", "watch"), []);
  assert.equal(filterProducts(products, "All", "  GALAXY  ").length, products.length);
});

test("prices are formatted in US dollars", () => {
  assert.equal(formatPrice(1299.99), "$1,299.99");
});
