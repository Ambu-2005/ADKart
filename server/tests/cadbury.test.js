import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { Product } from '../src/models/Product.js';
import {
  CADBURY_DAIRY_MILK_PRODUCTS,
  CHOCOLATES_CATEGORY_DEF
} from '../src/seed/cadburyDairyMilkData.js';

test('Cadbury Dairy Milk catalog defines 17 unique Indian-market varieties with distinct SKUs, slugs, and images', () => {
  assert.equal(CHOCOLATES_CATEGORY_DEF.slug, 'chocolates');
  assert.ok(CHOCOLATES_CATEGORY_DEF.subcategories.some((s) => s.slug === 'dairy-milk'));
  assert.equal(CADBURY_DAIRY_MILK_PRODUCTS.length, 17);

  const slugs = new Set();
  const skus = new Set();
  const imageUrls = new Set();
  const publicDir = path.resolve(process.cwd(), '..', 'client', 'public');

  for (const item of CADBURY_DAIRY_MILK_PRODUCTS) {
    assert.equal(item.brand, 'Cadbury');
    assert.equal(item.categorySlug, 'chocolates');
    assert.equal(item.subcategory, 'dairy-milk');
    assert.ok(item.weightGrams > 0, `Missing weightGrams for ${item.slug}`);
    assert.ok(item.price > 0, `Missing MRP for ${item.slug}`);
    assert.ok(item.ingredients.length > 10, `Missing ingredients for ${item.slug}`);
    assert.ok(item.allergens.length > 10, `Missing allergens for ${item.slug}`);
    assert.ok(Array.isArray(item.tags) && item.tags.length >= 3, `Missing tags for ${item.slug}`);

    assert.equal(slugs.has(item.slug), false, `Duplicate slug: ${item.slug}`);
    assert.equal(skus.has(item.sku), false, `Duplicate SKU: ${item.sku}`);
    const url = item.images?.[0]?.url;
    assert.ok(url, `Missing image URL for ${item.slug}`);
    assert.equal(imageUrls.has(url), false, `Duplicate image URL: ${url}`);

    slugs.add(item.slug);
    skus.add(item.sku);
    imageUrls.add(url);

    const diskPath = path.join(publicDir, url.replace(/^\//, ''));
    assert.equal(fs.existsSync(diskPath), true, `Missing packaging image on disk: ${diskPath}`);
  }
});

test('Product schema validates Cadbury weightGrams, ingredients, allergens, tags, and availabilityStatus virtual', async () => {
  const sample = CADBURY_DAIRY_MILK_PRODUCTS[0];
  const { categorySlug, collectionGroup, ...fields } = sample;
  const doc = new Product({
    ...fields,
    category: '507f1f77bcf86cd799439011'
  });

  await doc.validate();
  const json = doc.toJSON();
  assert.equal(json.weightGrams, 50);
  assert.equal(json.availabilityStatus, 'In Stock');
  assert.equal(json.sellingPrice, 45);
});
