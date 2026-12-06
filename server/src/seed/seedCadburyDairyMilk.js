import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Category, Product } from '../models/index.js';
import { CHOCOLATES_CATEGORY_DEF, CADBURY_DAIRY_MILK_PRODUCTS } from './cadburyDairyMilkData.js';

/**
 * Idempotent Cadbury Dairy Milk seeder.
 * - Preserves all existing categories and products untouched.
 * - Upserts only the 'Chocolates' category and 'Dairy Milk' / 'Cadbury' subcategories if missing.
 * - Inserts missing Cadbury Dairy Milk products without overwriting existing records.
 */
export async function seedCadburyDairyMilk({ disconnectWhenDone = false } = {}) {
  const connected = await connectDB();
  if (!connected) {
    throw new Error('MONGO_URI is required to run Cadbury Dairy Milk seed.');
  }

  let chocolatesCategory = await Category.findOne({ slug: CHOCOLATES_CATEGORY_DEF.slug });
  if (!chocolatesCategory) {
    chocolatesCategory = await Category.create(CHOCOLATES_CATEGORY_DEF);
    console.log(`[CADBURY-SEED] Created category: ${chocolatesCategory.name}`);
  } else {
    let addedSubs = 0;
    for (const sub of CHOCOLATES_CATEGORY_DEF.subcategories) {
      const exists = chocolatesCategory.subcategories.some((s) => s.slug === sub.slug);
      if (!exists) {
        chocolatesCategory.subcategories.push(sub);
        addedSubs += 1;
      }
    }
    if (addedSubs > 0) {
      await chocolatesCategory.save();
      console.log(`[CADBURY-SEED] Added ${addedSubs} subcategory(ies) to Chocolates`);
    }
  }

  let insertedCount = 0;
  let skippedCount = 0;

  for (const item of CADBURY_DAIRY_MILK_PRODUCTS) {
    const existing = await Product.findOne({
      $or: [{ slug: item.slug }, { sku: item.sku }]
    }).select('_id slug sku');

    if (existing) {
      skippedCount += 1;
      continue;
    }

    const { categorySlug, collectionGroup, ...productFields } = item;
    await Product.create({
      ...productFields,
      category: chocolatesCategory._id
    });
    insertedCount += 1;
  }

  const totalCadbury = await Product.countDocuments({
    brand: /^Cadbury$/i,
    subcategory: 'dairy-milk'
  });

  console.log(
    `[CADBURY-SEED] Complete: inserted=${insertedCount}, skippedExisting=${skippedCount}, totalCadburyDairyMilk=${totalCadbury}`
  );

  if (disconnectWhenDone) {
    await mongoose.disconnect();
  }

  return {
    insertedCount,
    skippedCount,
    totalCadbury,
    categoryId: String(chocolatesCategory._id)
  };
}

// Execute when run directly from CLI (`node src/seed/seedCadburyDairyMilk.js`)
if (process.argv[1] && process.argv[1].endsWith('seedCadburyDairyMilk.js')) {
  seedCadburyDairyMilk({ disconnectWhenDone: true })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[CADBURY-SEED] Failed:', err.message);
      process.exit(1);
    });
}
