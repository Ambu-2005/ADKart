import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { Product } from '../src/models/Product.js';
import { CHOCOLATES_15_PRODUCTS, CHOCOLATES_SWEETS_CATEGORY } from '../src/seed/chocolatesData.js';

const EXPECTED_FILENAMES = [
  'hazelnut-brownie.jpg',
  'silk-roasted-almond.jpg',
  'ferrero-rocher.jpg',
  'amul-dark-chocolate.jpg',
  'silk-hazelnut.jpg',
  'kinder-joy.jpg',
  'bournville.jpg',
  'kitkat.jpg',
  'milkybar.jpg',
  'five-star.jpg',
  'snickers.jpg',
  'fuse.jpg',
  'gems.jpg',
  'galaxy.jpg',
  'hersheys.jpg'
];

test('Chocolates & Sweets category and all 15 chocolate products have unique SKUs, slugs, and local JPG images', () => {
  assert.equal(CHOCOLATES_SWEETS_CATEGORY.name, 'Chocolates & Sweets');
  assert.equal(CHOCOLATES_SWEETS_CATEGORY.slug, 'chocolates-sweets');
  assert.equal(CHOCOLATES_15_PRODUCTS.length, 15);

  const publicChocDir = path.resolve(process.cwd(), '..', 'client', 'public', 'images', 'chocolates');
  const skus = new Set();
  const slugs = new Set();

  CHOCOLATES_15_PRODUCTS.forEach((item, idx) => {
    assert.ok(item.title && item.brand && item.price > 0);
    assert.equal(skus.has(item.sku), false, `Duplicate SKU: ${item.sku}`);
    assert.equal(slugs.has(item.slug), false, `Duplicate slug: ${item.slug}`);
    skus.add(item.sku);
    slugs.add(item.slug);

    const expectedUrl = `/images/chocolates/${EXPECTED_FILENAMES[idx]}`;
    assert.equal(item.images?.[0]?.url, expectedUrl);

    const filePath = path.join(publicChocDir, EXPECTED_FILENAMES[idx]);
    assert.equal(fs.existsSync(filePath), true, `Missing image file: ${filePath}`);
    const stat = fs.statSync(filePath);
    assert.ok(stat.size > 5000, `Image unexpectedly small: ${filePath}`);

    // Confirm real JPEG magic bytes (FF D8 FF)
    const fd = fs.openSync(filePath, 'r');
    const header = Buffer.alloc(3);
    fs.readSync(fd, header, 0, 3, 0);
    fs.closeSync(fd);
    assert.equal(header[0], 0xff);
    assert.equal(header[1], 0xd8);
    assert.equal(header[2], 0xff);
  });

  assert.equal(fs.existsSync(path.join(publicChocDir, 'chocolate-fallback.jpg')), true);
});

test('Product schema validates Chocolate weightVariants cleanly', async () => {
  const sample = CHOCOLATES_15_PRODUCTS[2]; // Ferrero Rocher
  const doc = new Product({
    ...sample,
    category: '507f1f77bcf86cd799439011'
  });

  await doc.validate();
  const json = doc.toJSON();
  assert.equal(json.weightVariants.length, 2);
  assert.equal(json.weightVariants[0].weightGrams, 38);
  assert.equal(json.weightVariants[1].weightGrams, 200);
});
