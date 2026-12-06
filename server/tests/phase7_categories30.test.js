import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { CATEGORIES_30 } from '../src/seed/categories30.js';
import { EXPANSION_PRODUCTS } from '../src/seed/productsExpansion.js';
import { Product } from '../src/models/Product.js';

const app = createApp();

test('CATEGORIES_30 defines exactly 30 unique main categories with subcategories', () => {
  assert.equal(CATEGORIES_30.length, 30);
  const slugs = new Set(CATEGORIES_30.map((c) => c.slug));
  assert.equal(slugs.size, 30);
  CATEGORIES_30.forEach((cat) => {
    assert.ok(Array.isArray(cat.subcategories) && cat.subcategories.length >= 5, `${cat.name} missing subcategories`);
  });
});

test('EXPANSION_PRODUCTS covers all 21 added categories with valid subcategory slugs', () => {
  const catMap = new Map(CATEGORIES_30.map((c) => [c.slug, c]));
  const covered = new Set();
  for (const prod of EXPANSION_PRODUCTS) {
    const cat = catMap.get(prod.categorySlug);
    assert.ok(cat, `Unknown categorySlug: ${prod.categorySlug}`);
    const hasSub = cat.subcategories.some((s) => s.slug === prod.subcategory);
    assert.ok(hasSub, `Unknown subcategory ${prod.subcategory} in ${prod.categorySlug}`);
    covered.add(prod.categorySlug);
  }
  assert.equal(covered.size, 21);
});

test('Product virtual aliases map title/price/discountPercent/ratingAverage/isFeatured/isBestSeller cleanly', async () => {
  const p = new Product({
    title: 'Alias Test',
    slug: 'alias-test',
    description: 'Desc',
    brand: 'TestBrand',
    category: '507f1f77bcf86cd799439011',
    images: [{ url: 'https://example.com/1.jpg' }],
    price: 1000,
    discountPercent: 25,
    stock: 10,
    sku: 'ADK-TEST-1',
    ratingAverage: 4.8,
    isFeatured: true,
    isBestSeller: true
  });
  await p.validate();
  const json = p.toJSON();
  assert.equal(json.name, 'Alias Test');
  assert.equal(json.originalPrice, 1000);
  assert.equal(json.discount, 25);
  assert.equal(json.sellingPrice, 750);
  assert.equal(json.ratings, 4.8);
  assert.equal(json.featured, true);
  assert.equal(json.bestSeller, true);
});

test('New admin subcategory and reorder endpoints reject unauthenticated callers with 401', async () => {
  const [reorderRes, addSubRes] = await Promise.all([
    request(app).patch('/api/v1/admin/categories/reorder').send({ orders: [] }),
    request(app).post('/api/v1/admin/categories/507f1f77bcf86cd799439011/subcategories').send({ name: 'Sub' })
  ]);
  assert.equal(reorderRes.status, 401);
  assert.equal(addSubRes.status, 401);
});
