import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Category, Product } from '../models/index.js';
import { CHOCOLATES_15_PRODUCTS, CHOCOLATES_SWEETS_CATEGORY } from './chocolatesData.js';

/**
 * Idempotent Chocolates & Sweets seeder.
 * - Preserves all existing categories and products without modifying/deleting them.
 * - Upserts 'Chocolates & Sweets' (`chocolates-sweets`) if absent.
 * - Inserts any missing products among the 15 signature chocolates without duplicates.
 */
export async function seedChocolates({ disconnectWhenDone = false } = {}) {
  const connected = await connectDB();
  if (!connected) {
    throw new Error('MONGO_URI is required to run Chocolates seed.');
  }

  let categoryDoc = await Category.findOne({ slug: CHOCOLATES_SWEETS_CATEGORY.slug });
  if (!categoryDoc) {
    categoryDoc = await Category.create(CHOCOLATES_SWEETS_CATEGORY);
    console.log(`[CHOCOLATES-SEED] Created category: ${categoryDoc.name} (${categoryDoc.slug})`);
  } else {
    let addedSubs = 0;
    for (const sub of CHOCOLATES_SWEETS_CATEGORY.subcategories) {
      if (!categoryDoc.subcategories.some((s) => s.slug === sub.slug)) {
        categoryDoc.subcategories.push(sub);
        addedSubs += 1;
      }
    }
    if (addedSubs > 0) {
      await categoryDoc.save();
      console.log(`[CHOCOLATES-SEED] Added ${addedSubs} subcategory(ies) to ${categoryDoc.name}`);
    }
  }

  let insertedCount = 0;
  let skippedCount = 0;

  for (const item of CHOCOLATES_15_PRODUCTS) {
    const exists = await Product.findOne({
      $or: [{ slug: item.slug }, { sku: item.sku }]
    }).select('_id slug sku');

    if (exists) {
      skippedCount += 1;
      continue;
    }

    await Product.create({
      ...item,
      category: categoryDoc._id
    });
    insertedCount += 1;
  }

  const totalInCategory = await Product.countDocuments({ category: categoryDoc._id });
  console.log(
    `[CHOCOLATES-SEED] Complete: inserted=${insertedCount}, skippedExisting=${skippedCount}, totalInCategory=${totalInCategory}`
  );

  if (disconnectWhenDone) {
    await mongoose.disconnect();
  }

  return {
    insertedCount,
    skippedCount,
    totalInCategory,
    categoryId: String(categoryDoc._id)
  };
}

if (process.argv[1] && process.argv[1].endsWith('seedChocolates.js')) {
  seedChocolates({ disconnectWhenDone: true })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[CHOCOLATES-SEED] Failed:', err.message);
      process.exit(1);
    });
}
