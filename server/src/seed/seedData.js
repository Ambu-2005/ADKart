import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { connectDB } from '../config/db.js';
import { User, Category, Product, Address, Review } from '../models/index.js';
import { backupDatabase } from './backupDatabase.js';
import { CATEGORIES_30 } from './categories30.js';
import { EXISTING_PRODUCT_SUBCATEGORIES, EXPANSION_PRODUCTS } from './productsExpansion.js';

const ORIGINAL_36_PRODUCTS = [
  {
    title: 'SoundPulse ANC Wireless Over-Ear Headphones',
    slug: 'soundpulse-anc-wireless-headphones',
    brand: 'SoundPulse',
    categorySlug: 'electronics',
    sku: 'ADK-EL-1001',
    price: 7999,
    discountPercent: 35,
    stock: 48,
    soldCount: 410,
    isFeatured: true,
    isTrending: true,
    isBestSeller: true,
    isSpecialOffer: false,
    description:
      'Hybrid active noise cancellation headphones with 40mm dynamic drivers, 50-hour battery life, multipoint Bluetooth 5.3, and fast USB-C charging.',
    highlights: [
      '42dB Hybrid Active Noise Cancellation with Transparency Mode',
      'Up to 50 hours playback on a single charge',
      '10-minute rapid charge delivers 6 hours of listening',
      'Memory-foam protein leather ear cushions'
    ],
    specifications: { Connectivity: 'Bluetooth 5.3 / AUX', Battery: '50 Hours', Weight: '254g', Warranty: '1 Year' },
    images: [
      { url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80', alt: 'SoundPulse Headphones Front' },
      { url: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=800&q=80', alt: 'SoundPulse Headphones Side' }
    ]
  },
  {
    title: 'ApexBook Air 14" Ultrabook (16GB RAM / 512GB SSD)',
    slug: 'apexbook-air-14-ultrabook',
    brand: 'ApexTech',
    categorySlug: 'electronics',
    sku: 'ADK-EL-1002',
    price: 68990,
    discountPercent: 18,
    stock: 19,
    soldCount: 165,
    isFeatured: true,
    isTrending: false,
    isSpecialOffer: true,
    description:
      'Featherweight aluminum chassis ultrabook powered by an 8-core processor, vivid 2.2K IPS anti-glare display, backlit keyboard, and Thunderbolt USB-C.',
    highlights: [
      '14-inch 2.2K IPS Anti-Glare 350-nit Display',
      '16GB LPDDR5 RAM & 512GB PCIe Gen4 NVMe SSD',
      '12-hour battery with 65W USB-C PD charger',
      'Fingerprint power button & 1080p privacy shutter webcam'
    ],
    specifications: { Display: '14" 2.2K IPS', Memory: '16GB LPDDR5', Storage: '512GB NVMe SSD', Weight: '1.28 kg' },
    images: [
      { url: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80', alt: 'ApexBook Air Laptop' },
      { url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80', alt: 'ApexBook Open View' }
    ]
  },
  {
    title: 'ChronoFit AMOLED Smart Watch with Bluetooth Calling',
    slug: 'chronofit-amoled-smart-watch',
    brand: 'ChronoFit',
    categorySlug: 'electronics',
    sku: 'ADK-EL-1003',
    price: 4999,
    discountPercent: 40,
    stock: 72,
    soldCount: 520,
    isFeatured: false,
    isTrending: true,
    isBestSeller: true,
    isSpecialOffer: true,
    description:
      '1.43-inch Always-On AMOLED smartwatch featuring SpO2 & heart-rate monitoring, 110+ sports modes, IP68 water resistance, and crisp Bluetooth calling.',
    highlights: [
      '1.43" 60Hz AMOLED Display (700 nits brightness)',
      '7-day typical battery life',
      '24/7 Heart Rate, SpO2, Sleep & Stress tracking',
      'IP68 dust & water resistance'
    ],
    specifications: { Screen: '1.43" AMOLED', WaterResistance: 'IP68', Battery: '7 Days', Strap: '22mm Silicone' },
    images: [
      { url: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80', alt: 'ChronoFit Smartwatch' },
      { url: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=800&q=80', alt: 'ChronoFit Watch Face' }
    ]
  },
  {
    title: 'LumixShot 4K Action & Vlogging Camera',
    slug: 'lumixshot-4k-action-camera',
    brand: 'LumixShot',
    categorySlug: 'electronics',
    sku: 'ADK-EL-1004',
    price: 15999,
    discountPercent: 25,
    stock: 26,
    soldCount: 98,
    isFeatured: true,
    isTrending: false,
    isSpecialOffer: false,
    description:
      'Compact 4K60 action camera with 6-axis electronic image stabilization, dual color screens, and waterproof housing up to 30 meters.',
    highlights: [
      '4K 60fps Video & 20MP RAW/JPEG Stills',
      '6-Axis HyperSmooth Electronic Stabilization',
      'Includes 30m waterproof case & handlebar mount'
    ],
    specifications: { Resolution: '4K / 60fps', Stabilization: '6-Axis EIS', Waterproof: '30m with Case', Storage: 'MicroSD up to 256GB' },
    images: [
      { url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80', alt: 'LumixShot Camera' },
      { url: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=800&q=80', alt: 'LumixShot Lens Detail' }
    ]
  },
  {
    title: 'Vastraa Men’s Supima Cotton Crewneck T-Shirt (Pack of 2)',
    slug: 'vastraa-supima-cotton-tshirt-pack',
    brand: 'Vastraa',
    categorySlug: 'fashion',
    sku: 'ADK-FA-2001',
    price: 1799,
    discountPercent: 30,
    stock: 120,
    soldCount: 640,
    isFeatured: false,
    isTrending: true,
    isBestSeller: true,
    isSpecialOffer: true,
    description:
      'Ultra-soft 100% combed Supima cotton t-shirts engineered for breathable everyday comfort with pre-shrunk Bio-Wash finish.',
    highlights: [
      '200 GSM 100% Combed Supima Cotton',
      'Breathable regular fit with reinforced collar rib',
      'Colors: Classic Navy & Slate Grey'
    ],
    specifications: { Fabric: '100% Cotton', Fit: 'Regular Fit', Care: 'Machine Wash Cold', PackSize: '2 T-Shirts' },
    images: [
      { url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80', alt: 'Supima Cotton T-Shirt' },
      { url: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80', alt: 'T-Shirt Fabric Detail' }
    ]
  },
  {
    title: 'StrideX CloudFoam Running & Walking Sneakers',
    slug: 'stridex-cloudfoam-running-sneakers',
    brand: 'StrideX',
    categorySlug: 'fashion',
    sku: 'ADK-FA-2002',
    price: 3999,
    discountPercent: 38,
    stock: 54,
    soldCount: 385,
    isFeatured: true,
    isTrending: true,
    isBestSeller: true,
    isSpecialOffer: false,
    description:
      'Lightweight engineered mesh sneakers with dual-density cushioned EVA midsole and high-traction rubber outsole for road runs and all-day wear.',
    highlights: [
      'Breathable 3D knitted mesh upper',
      'Shock-absorbing CloudFoam cushioned insole',
      'Anti-skid grooved rubber sole'
    ],
    specifications: { Upper: 'Engineered Mesh', Sole: 'EVA + Rubber', Closure: 'Lace-Up', Weight: '240g per shoe' },
    images: [
      { url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80', alt: 'StrideX Sneakers' },
      { url: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=800&q=80', alt: 'StrideX Side Profile' }
    ]
  },
  {
    title: 'NoorWeave Women’s Pure Linen Relaxed Shirt',
    slug: 'noorweave-linen-relaxed-shirt',
    brand: 'NoorWeave',
    categorySlug: 'fashion',
    sku: 'ADK-FA-2003',
    price: 2499,
    discountPercent: 24,
    stock: 44,
    soldCount: 210,
    isFeatured: true,
    isTrending: false,
    isSpecialOffer: false,
    description:
      'Airy European flax linen button-down shirt tailored for warm Indian summers with mother-of-pearl buttons and rolled-cuff tabs.',
    highlights: [
      '100% Breathable Flax Linen',
      'Relaxed tailored silhouette for work or weekend',
      'Natural moisture-wicking weave'
    ],
    specifications: { Fabric: '100% Linen', Sleeve: 'Full Sleeve', Pattern: 'Solid', Care: 'Gentle Wash' },
    images: [
      { url: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=800&q=80', alt: 'Linen Relaxed Shirt' },
      { url: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=800&q=80', alt: 'Linen Collection' }
    ]
  },
  {
    title: 'UrbanDenim Stretch Slim-Tapered Jeans',
    slug: 'urbandenim-stretch-slim-jeans',
    brand: 'UrbanDenim',
    categorySlug: 'fashion',
    sku: 'ADK-FA-2004',
    price: 2799,
    discountPercent: 32,
    stock: 67,
    soldCount: 295,
    isFeatured: false,
    isTrending: false,
    isSpecialOffer: true,
    description:
      '11.5 oz comfort-stretch denim in deep indigo wash with reinforced bartack stitching and classic 5-pocket styling.',
    highlights: [
      '98% Cotton, 2% Elastane comfort stretch',
      'Fade-resistant deep indigo dye',
      'YKK brass zip fly'
    ],
    specifications: { Fit: 'Slim Tapered', Rise: 'Mid Rise', Material: 'Cotton Elastane', Pockets: '5' },
    images: [
      { url: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80', alt: 'UrbanDenim Jeans' },
      { url: 'https://images.unsplash.com/photo-1582552938357-32b906df40cb?auto=format&fit=crop&w=800&q=80', alt: 'Denim Texture' }
    ]
  },
  {
    title: 'ChefCraft Tri-Ply Stainless Steel Kadhai with Glass Lid (26cm)',
    slug: 'chefcraft-triply-stainless-kadhai',
    brand: 'ChefCraft',
    categorySlug: 'home-and-kitchen',
    sku: 'ADK-HK-3001',
    price: 3499,
    discountPercent: 29,
    stock: 52,
    soldCount: 445,
    isFeatured: true,
    isTrending: true,
    isBestSeller: true,
    isSpecialOffer: false,
    description:
      'Heavy-gauge 2.6mm tri-ply stainless steel kadhai with an encapsulated aluminum core for even heat distribution across gas and induction stoves.',
    highlights: [
      'Food-grade 304 stainless steel interior (toxin-free)',
      'Induction & gas compatible flat base',
      'Tempered glass lid with steam vent & cool-touch riveted handles'
    ],
    specifications: { Diameter: '26 cm', Capacity: '3.2 Litres', Material: 'Tri-Ply SS304', InductionSafe: 'Yes' },
    images: [
      { url: 'https://images.unsplash.com/photo-1584990347449-a5d9f800a783?auto=format&fit=crop&w=800&q=80', alt: 'Tri-Ply Kadhai' },
      { url: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=800&q=80', alt: 'Kitchen Cookware' }
    ]
  },
  {
    title: 'AeroCrisp 4.5L Digital Air Fryer (1500W)',
    slug: 'aerocrisp-45l-digital-air-fryer',
    brand: 'AeroHome',
    categorySlug: 'home-and-kitchen',
    sku: 'ADK-HK-3002',
    price: 8999,
    discountPercent: 42,
    stock: 31,
    soldCount: 330,
    isFeatured: true,
    isTrending: true,
    isSpecialOffer: true,
    description:
      '360-degree rapid air circulation fryer with 8 one-touch presets, LED touch panel, and dishwasher-safe PFOA-free non-stick basket.',
    highlights: [
      'Up to 85% less oil compared to deep frying',
      '8 digital presets: Fries, Paneer, Chicken, Bake & Dehydrate',
      'Auto shut-off safety & 60-minute timer'
    ],
    specifications: { Capacity: '4.5 Litres', Power: '1500W', TempRange: '80°C - 200°C', Warranty: '2 Years' },
    images: [
      { url: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=800&q=80', alt: 'AeroCrisp Air Fryer' },
      { url: 'https://images.unsplash.com/photo-1585515320310-259814833e62?auto=format&fit=crop&w=800&q=80', alt: 'Kitchen Appliance' }
    ]
  },
  {
    title: 'BrewMaster 15-Bar Espresso & Cappuccino Maker',
    slug: 'brewmaster-15bar-espresso-maker',
    brand: 'BrewMaster',
    categorySlug: 'home-and-kitchen',
    sku: 'ADK-HK-3003',
    price: 12999,
    discountPercent: 23,
    stock: 18,
    soldCount: 140,
    isFeatured: false,
    isTrending: false,
    isSpecialOffer: false,
    description:
      'Cafe-quality home espresso machine with Italian 15-bar pressure pump, stainless steam frothing wand, and removable 1.5L water tank.',
    highlights: [
      '15-bar high-pressure extraction for rich crema',
      'Integrated milk frother wand for lattes & cappuccinos',
      'Warming tray on top for pre-heated cups'
    ],
    specifications: { Pressure: '15 Bar', Tank: '1.5 Litres', Power: '1100W', Body: 'Brushed Steel' },
    images: [
      { url: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=800&q=80', alt: 'BrewMaster Espresso Maker' },
      { url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80', alt: 'Fresh Espresso' }
    ]
  },
  {
    title: 'CloudLoom 400TC Egyptian Cotton King Bedsheet Set',
    slug: 'cloudloom-400tc-cotton-bedsheet',
    brand: 'CloudLoom',
    categorySlug: 'home-and-kitchen',
    sku: 'ADK-HK-3004',
    price: 2999,
    discountPercent: 33,
    stock: 60,
    soldCount: 270,
    isFeatured: false,
    isTrending: false,
    isSpecialOffer: true,
    description:
      'Silky sateen-weave 400 thread count king bedsheet (108" x 108") paired with 2 matching pillow covers.',
    highlights: [
      '100% Long-staple breathable cotton',
      'OEKO-TEX certified skin-friendly dyes',
      'Includes 1 King sheet + 2 pillow covers'
    ],
    specifications: { ThreadCount: '400 TC', Size: 'King (108x108 in)', Material: '100% Cotton', Pieces: '3' },
    images: [
      { url: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80', alt: 'CloudLoom Bedsheet' },
      { url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80', alt: 'Bedroom Linen' }
    ]
  },
  {
    title: 'OrchardHarvest Premium California Almonds (1kg Resealable Pack)',
    slug: 'orchardharvest-california-almonds-1kg',
    brand: 'OrchardHarvest',
    categorySlug: 'grocery',
    sku: 'ADK-GR-4001',
    price: 1199,
    discountPercent: 25,
    stock: 150,
    soldCount: 780,
    isFeatured: true,
    isTrending: true,
    isBestSeller: true,
    isSpecialOffer: true,
    description:
      'Crunchy, hand-sorted whole California Nonpareil almonds rich in protein, vitamin E, and natural fiber. Packed in nitrogen-flushed freshness pouch.',
    highlights: [
      '100% Natural Nonpareil grade whole almonds',
      'Zero preservatives, zero added salt or oil',
      'Resealable zip-lock stand-up pouch'
    ],
    specifications: { Weight: '1 kg', Origin: 'California', ShelfLife: '9 Months', Diet: 'Vegan & Gluten-Free' },
    images: [
      { url: 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=800&q=80', alt: 'California Almonds' },
      { url: 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=800&q=80', alt: 'Dry Fruits Bowl' }
    ]
  },
  {
    title: 'NilgiriMist Single-Origin Arabica Filter Coffee Powder (500g)',
    slug: 'nilgirimist-arabica-coffee-500g',
    brand: 'NilgiriMist',
    categorySlug: 'grocery',
    sku: 'ADK-GR-4002',
    price: 599,
    discountPercent: 17,
    stock: 95,
    soldCount: 410,
    isFeatured: false,
    isTrending: true,
    isSpecialOffer: false,
    description:
      'Medium-dark roast 100% Chikmagalur & Nilgiri Arabica beans freshly ground for French press, pour-over, and South Indian filter coffee.',
    highlights: [
      '100% Pure Arabica with notes of dark chocolate & caramel',
      'Small-batch roasted weekly',
      'One-way degassing valve pack'
    ],
    specifications: { Weight: '500g', Roast: 'Medium-Dark', Grind: 'Medium-Fine', Origin: 'Karnataka & Tamil Nadu' },
    images: [
      { url: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80', alt: 'Arabica Coffee Pack' },
      { url: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=800&q=80', alt: 'Roasted Coffee Beans' }
    ]
  },
  {
    title: 'PureEarth Cold-Pressed Extra Virgin Olive Oil (1 Litre)',
    slug: 'pureearth-extra-virgin-olive-oil-1l',
    brand: 'PureEarth',
    categorySlug: 'grocery',
    sku: 'ADK-GR-4003',
    price: 1450,
    discountPercent: 22,
    stock: 64,
    soldCount: 315,
    isFeatured: false,
    isTrending: false,
    isSpecialOffer: true,
    description:
      'First cold-pressed Mediterranean extra virgin olive oil bottled in UV-protected dark glass to preserve polyphenols and delicate aroma.',
    highlights: [
      'Acidity < 0.4% cold-extracted',
      'Ideal for salads, sauteing, and marinades',
      'Rich in monounsaturated fats & antioxidants'
    ],
    specifications: { Volume: '1 Litre', Extraction: 'First Cold Press', Packaging: 'Dark Glass Bottle' },
    images: [
      { url: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80', alt: 'Extra Virgin Olive Oil' },
      { url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80', alt: 'Artisan Pantry' }
    ]
  },
  {
    title: 'HimalayanGold Raw Multiflora Forest Honey (500g)',
    slug: 'himalayangold-raw-forest-honey-500g',
    brand: 'HimalayanGold',
    categorySlug: 'grocery',
    sku: 'ADK-GR-4004',
    price: 499,
    discountPercent: 20,
    stock: 110,
    soldCount: 360,
    isFeatured: false,
    isTrending: false,
    isSpecialOffer: false,
    description:
      'Unprocessed, NMR-tested pure multiflora honey ethically harvested from high-altitude Himalayan wildflowers.',
    highlights: [
      'Zero added sugar syrup or antibiotics',
      'Unfiltered to retain natural pollen & enzymes',
      'Glass jar packaging'
    ],
    specifications: { Weight: '500g', Source: 'Himachal Forests', Testing: 'NMR Certified' },
    images: [
      { url: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=800&q=80', alt: 'Raw Forest Honey' },
      { url: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?auto=format&fit=crop&w=800&q=80', alt: 'Honey Dipper' }
    ]
  },
  {
    title: 'DermaGlow 10% Vitamin C + Hyaluronic Acid Face Serum (30ml)',
    slug: 'dermaglow-vitamin-c-face-serum',
    brand: 'DermaGlow',
    categorySlug: 'beauty',
    sku: 'ADK-BE-5001',
    price: 799,
    discountPercent: 25,
    stock: 85,
    soldCount: 540,
    isFeatured: true,
    isTrending: true,
    isBestSeller: true,
    isSpecialOffer: true,
    description:
      'Dermatologist-tested brightening serum formulated with stable ethyl ascorbic acid, ferulic acid, and multi-molecular hyaluronic acid.',
    highlights: [
      'Targets dullness, uneven skin tone & dark spots',
      'Fragrance-free, paraben-free & cruelty-free',
      'Lightweight non-sticky absorption for all skin types'
    ],
    specifications: { Volume: '30 ml', KeyActives: '10% Vitamin C + 1% HA', SkinType: 'All Skin Types' },
    images: [
      { url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80', alt: 'Vitamin C Face Serum' },
      { url: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=800&q=80', alt: 'Skincare Bottle' }
    ]
  },
  {
    title: 'SunShield SPF 50 PA++++ Invisible Gel Sunscreen (50g)',
    slug: 'sunshield-spf50-gel-sunscreen',
    brand: 'DermaGlow',
    categorySlug: 'beauty',
    sku: 'ADK-BE-5002',
    price: 599,
    discountPercent: 15,
    stock: 104,
    soldCount: 490,
    isFeatured: false,
    isTrending: true,
    isSpecialOffer: false,
    description:
      'Zero-white-cast broad-spectrum UVA/UVB gel sunscreen enriched with niacinamide and ceramides for humid Indian weather.',
    highlights: [
      'SPF 50 PA++++ broad spectrum protection',
      'Matte, sweat-resistant finish with zero white cast',
      'Non-comedogenic & safe under makeup'
    ],
    specifications: { Weight: '50g', SPF: '50 PA++++', Finish: 'Matte Invisible Gel' },
    images: [
      { url: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80', alt: 'Gel Sunscreen' },
      { url: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=800&q=80', alt: 'Skincare Routine' }
    ]
  },
  {
    title: 'BotaniCare Moroccan Argan & Rosemary Hair Growth Oil (200ml)',
    slug: 'botanicare-argan-rosemary-hair-oil',
    brand: 'BotaniCare',
    categorySlug: 'beauty',
    sku: 'ADK-BE-5003',
    price: 649,
    discountPercent: 20,
    stock: 76,
    soldCount: 255,
    isFeatured: false,
    isTrending: false,
    isSpecialOffer: false,
    description:
      'Cold-pressed blend of Moroccan argan, rosemary essential oil, bhringraj, and sweet almond oil to nourish roots and tame frizz.',
    highlights: [
      'Mineral-oil free & silicone-free botanical formula',
      'Includes root applicator comb cap',
      'Reduces breakage and boosts natural shine'
    ],
    specifications: { Volume: '200 ml', HairType: 'All Hair Types', Formula: '100% Cold-Pressed Oils' },
    images: [
      { url: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=800&q=80', alt: 'Hair Oil Bottle' },
      { url: 'https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=800&q=80', alt: 'Natural Haircare' }
    ]
  },
  {
    title: 'VelvetSilk Ceramic Ionic Hair Straightener Brush',
    slug: 'velvetsilk-ionic-hair-straightener-brush',
    brand: 'VelvetSilk',
    categorySlug: 'beauty',
    sku: 'ADK-BE-5004',
    price: 2499,
    discountPercent: 36,
    stock: 38,
    soldCount: 190,
    isFeatured: true,
    isTrending: false,
    isSpecialOffer: true,
    description:
      'Fast-heating ceramic tourmaline straightening brush with 5 digital temperature levels (130°C–210°C) and anti-scald bristle tips.',
    highlights: [
      '30-second PTC rapid heat-up',
      'Negative ion emitter tames static & frizz',
      '360° swivel cord & auto 30-min shutoff'
    ],
    specifications: { TempLevels: '130°C - 210°C', Coating: 'Ceramic Tourmaline', Warranty: '1 Year' },
    images: [
      { url: 'https://images.unsplash.com/photo-1522338242992-e1a54906a8da?auto=format&fit=crop&w=800&q=80', alt: 'Hair Styling Brush' },
      { url: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80', alt: 'Beauty Essentials' }
    ]
  },
  {
    title: 'Systems Thinking for Builders — Hardcover Edition',
    slug: 'systems-thinking-for-builders-hardcover',
    brand: 'NorthStar Press',
    categorySlug: 'books',
    sku: 'ADK-BK-6001',
    price: 799,
    discountPercent: 25,
    stock: 80,
    soldCount: 340,
    isFeatured: true,
    isTrending: false,
    isSpecialOffer: false,
    description:
      'A practical guide to designing resilient software, products, and organizations through feedback loops, mental models, and real-world case studies.',
    highlights: [
      '320 pages on crisp cream archival paper',
      'Includes 40+ architectural diagrams & checklists',
      'Sewn hardcover binding'
    ],
    specifications: { Format: 'Hardcover', Pages: '320', Language: 'English', Publisher: 'NorthStar Press' },
    images: [
      { url: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80', alt: 'Hardcover Book' },
      { url: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80', alt: 'Book Pages' }
    ]
  },
  {
    title: 'The Quiet Harbour — Contemporary Indian Fiction (Paperback)',
    slug: 'the-quiet-harbour-fiction-paperback',
    brand: 'Indigo Ink',
    categorySlug: 'books',
    sku: 'ADK-BK-6002',
    price: 450,
    discountPercent: 20,
    stock: 92,
    soldCount: 280,
    isFeatured: false,
    isTrending: true,
    isSpecialOffer: false,
    description:
      'A deeply moving coastal story spanning three generations in Kochi, exploring memory, craft, and home.',
    highlights: [
      'Winner of the 2025 Coastal Readers Choice Award',
      'Includes reader discussion guide'
    ],
    specifications: { Format: 'Paperback', Pages: '284', Language: 'English', Genre: 'Literary Fiction' },
    images: [
      { url: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=800&q=80', alt: 'Fiction Paperback' },
      { url: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=800&q=80', alt: 'Stacked Books' }
    ]
  },
  {
    title: 'Full-Stack Engineering Playbook (2nd Edition)',
    slug: 'full-stack-engineering-playbook-2e',
    brand: 'CodeCraft Press',
    categorySlug: 'books',
    sku: 'ADK-BK-6003',
    price: 999,
    discountPercent: 30,
    stock: 55,
    soldCount: 465,
    isFeatured: true,
    isTrending: true,
    isBestSeller: true,
    isSpecialOffer: true,
    description:
      'Hands-on reference covering modern React architecture, Node.js APIs, MongoDB schema design, caching, testing, and cloud deployment.',
    highlights: [
      'Updated for modern Node, React & MongoDB Atlas patterns',
      'End-to-end security & performance checklists'
    ],
    specifications: { Format: 'Paperback', Pages: '468', Language: 'English', Edition: '2nd Edition' },
    images: [
      { url: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=800&q=80', alt: 'Engineering Playbook' },
      { url: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=800&q=80', alt: 'Technical Library' }
    ]
  },
  {
    title: 'Everyday Indian Spice Kitchen — Illustrated Cookbook',
    slug: 'everyday-indian-spice-kitchen-cookbook',
    brand: 'Saffron Leaf',
    categorySlug: 'books',
    sku: 'ADK-BK-6004',
    price: 899,
    discountPercent: 22,
    stock: 41,
    soldCount: 175,
    isFeatured: false,
    isTrending: false,
    isSpecialOffer: false,
    description:
      '85 regional vegetarian and comfort recipes with step-by-step spice tempering guides and pantry prep tips.',
    highlights: [
      'Full-color step photography for every recipe',
      'Lay-flat binding for kitchen counters'
    ],
    specifications: { Format: 'Hardcover', Pages: '240', Language: 'English', Illustrations: 'Full Color' },
    images: [
      { url: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=800&q=80', alt: 'Cookbook Cover' },
      { url: 'https://images.unsplash.com/photo-1476275466078-4007374efbbe?auto=format&fit=crop&w=800&q=80', alt: 'Open Book' }
    ]
  },
  {
    title: 'ZenFlex 8mm High-Density TPE Yoga & Pilates Mat with Strap',
    slug: 'zenflex-8mm-tpe-yoga-mat',
    brand: 'ZenFlex',
    categorySlug: 'sports',
    sku: 'ADK-SP-7001',
    price: 1699,
    discountPercent: 35,
    stock: 74,
    soldCount: 415,
    isFeatured: false,
    isTrending: true,
    isSpecialOffer: true,
    description:
      'Eco-friendly dual-layer non-slip TPE yoga mat with alignment lines, sweat-resistant texture, and lightweight carry strap.',
    highlights: [
      '8mm joint-cushioning closed-cell TPE foam',
      'Dual-sided wave grip prevents sliding on tile or wood',
      'Dimensions: 183cm x 61cm'
    ],
    specifications: { Thickness: '8 mm', Material: 'Eco TPE', Dimensions: '183 x 61 cm', Weight: '950g' },
    images: [
      { url: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=800&q=80', alt: 'ZenFlex Yoga Mat' },
      { url: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=800&q=80', alt: 'Yoga Workout' }
    ]
  },
  {
    title: 'IronCore Adjustable Dumbbell Pair (2kg – 12kg Each)',
    slug: 'ironcore-adjustable-dumbbell-pair',
    brand: 'IronCore',
    categorySlug: 'sports',
    sku: 'ADK-SP-7002',
    price: 5499,
    discountPercent: 27,
    stock: 22,
    soldCount: 195,
    isFeatured: true,
    isTrending: false,
    isSpecialOffer: false,
    description:
      'Space-saving home gym adjustable hex dumbbells with knurled anti-slip steel grip and spin-lock safety collars.',
    highlights: [
      'Total 24kg modular cast-iron weight plates',
      'Anti-roll octagonal floor-safe coating',
      'Includes 2 steel rods + 4 spin-lock nuts'
    ],
    specifications: { WeightRange: '2kg - 12kg x 2', Material: 'Coated Cast Iron', Grip: 'Knurled Chrome Steel' },
    images: [
      { url: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=800&q=80', alt: 'Adjustable Dumbbells' },
      { url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80', alt: 'Home Fitness' }
    ]
  },
  {
    title: 'AeroSmash Carbon Graphite Badminton Racket Set (2 Rackets + 3 Shuttles)',
    slug: 'aerosmash-graphite-badminton-set',
    brand: 'AeroSmash',
    categorySlug: 'sports',
    sku: 'ADK-SP-7003',
    price: 2299,
    discountPercent: 30,
    stock: 46,
    soldCount: 310,
    isFeatured: false,
    isTrending: false,
    isSpecialOffer: true,
    description:
      'Isometric high-modulus graphite rackets engineered for fast wrist control and crisp smash power, complete with 3 nylon shuttlecocks and full cover.',
    highlights: [
      'Lightweight 84g (4U) carbon graphite frame',
      'Pre-strung at 24 lbs tension',
      'Includes zippered padded shoulder bag'
    ],
    specifications: { Frame: 'Carbon Graphite', WeightClass: '4U (84g)', Tension: '24 lbs', Pack: '2 Rackets + 3 Shuttles' },
    images: [
      { url: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80', alt: 'Badminton Rackets' },
      { url: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80', alt: 'Sports Gear' }
    ]
  },
  {
    title: 'HydroStride Insulated Stainless Steel Sports Flask (1 Litre)',
    slug: 'hydrostride-insulated-sports-flask-1l',
    brand: 'HydroStride',
    categorySlug: 'sports',
    sku: 'ADK-SP-7004',
    price: 999,
    discountPercent: 25,
    stock: 130,
    soldCount: 495,
    isFeatured: false,
    isTrending: true,
    isBestSeller: true,
    isSpecialOffer: false,
    description:
      'Double-wall vacuum-insulated 18/8 stainless steel water bottle keeping drinks icy cold for 24 hours or piping hot for 12 hours.',
    highlights: [
      'Leak-proof flip-sip & wide-mouth dual cap',
      'Sweat-free powder-coated matte navy exterior',
      'BPA-free food grade 304 steel'
    ],
    specifications: { Capacity: '1000 ml', Material: '18/8 Stainless Steel', ColdRetention: '24 Hours', HotRetention: '12 Hours' },
    images: [
      { url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80', alt: 'Insulated Flask' },
      { url: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=800&q=80', alt: 'Sports Bottle' }
    ]
  },
  {
    title: 'BrickCraft 620-Piece Creative City & Robotics Building Set',
    slug: 'brickcraft-620pc-creative-building-set',
    brand: 'BrickCraft',
    categorySlug: 'toys',
    sku: 'ADK-TY-8001',
    price: 1999,
    discountPercent: 30,
    stock: 58,
    soldCount: 375,
    isFeatured: true,
    isTrending: true,
    isSpecialOffer: true,
    description:
      'Precision interlocking ABS building bricks with wheels, gears, doors, and illustrated 12-in-1 model guide for ages 6+.',
    highlights: [
      '620 vibrant precision-molded non-toxic ABS pieces',
      'Builds vehicles, bridges & robotic cranes',
      'Sturdy reusable storage tub included'
    ],
    specifications: { Pieces: '620', AgeGroup: '6 - 12 Years', Material: 'BPA-Free ABS', Weight: '1.1 kg' },
    images: [
      { url: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?auto=format&fit=crop&w=800&q=80', alt: 'Building Bricks Set' },
      { url: 'https://images.unsplash.com/photo-1560961911-ba7ef651a56c?auto=format&fit=crop&w=800&q=80', alt: 'Colorful Toy Blocks' }
    ]
  },
  {
    title: 'SparkLab Solar & Circuit STEM Explorer Kit (35 Experiments)',
    slug: 'sparklab-solar-circuit-stem-kit',
    brand: 'SparkLab',
    categorySlug: 'toys',
    sku: 'ADK-TY-8002',
    price: 1499,
    discountPercent: 20,
    stock: 42,
    soldCount: 220,
    isFeatured: true,
    isTrending: false,
    isSpecialOffer: false,
    description:
      'Solderless snap-circuit electronics and solar rover kit teaching kids real fundamentals of switches, motors, LEDs, and clean energy.',
    highlights: [
      'No soldering required — safe snap connectors',
      '35 guided science & robotics experiments',
      'Full-color illustrated manual'
    ],
    specifications: { Experiments: '35', AgeGroup: '8+ Years', Power: 'Solar Panel + AA (not included)' },
    images: [
      { url: 'https://images.unsplash.com/photo-1535378917042-10a22c95931a?auto=format&fit=crop&w=800&q=80', alt: 'STEM Robotics Kit' },
      { url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80', alt: 'Circuit Learning' }
    ]
  },
  {
    title: 'WoodlandFriends Giant Plush Bear (50cm)',
    slug: 'woodlandfriends-giant-plush-bear',
    brand: 'WoodlandFriends',
    categorySlug: 'toys',
    sku: 'ADK-TY-8003',
    price: 1199,
    discountPercent: 25,
    stock: 66,
    soldCount: 290,
    isFeatured: false,
    isTrending: false,
    isSpecialOffer: true,
    description:
      'Ultra-cuddly hypoallergenic microfiber plush teddy bear with embroidered child-safe eyes and machine-washable stuffing.',
    highlights: [
      'EN71 safety certified plush fabric',
      'Zero small detachable plastic parts',
      '50cm huggable sitting height'
    ],
    specifications: { Height: '50 cm', Filling: 'Virgin Hollow Fiber', AgeGroup: '3+ Years' },
    images: [
      { url: 'https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=800&q=80', alt: 'Plush Teddy Bear' },
      { url: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?auto=format&fit=crop&w=800&q=80', alt: 'Soft Toy Collection' }
    ]
  },
  {
    title: 'GrandStrategy Magnetic Folding Wooden Chess & Checkers Set',
    slug: 'grandstrategy-magnetic-wooden-chess',
    brand: 'GrandStrategy',
    categorySlug: 'toys',
    sku: 'ADK-TY-8004',
    price: 1399,
    discountPercent: 21,
    stock: 37,
    soldCount: 260,
    isFeatured: false,
    isTrending: true,
    isSpecialOffer: false,
    description:
      'Hand-finished 12-inch folding walnut-tone wooden chessboard with felted magnetic Staunton pieces and internal storage slots.',
    highlights: [
      'Magnetic bases keep pieces steady during travel',
      'Includes 24 bonus wooden checkers coins',
      'Velvet-lined internal piece tray'
    ],
    specifications: { BoardSize: '12 x 12 inches', Material: 'Sheesham & Boxwood', AgeGroup: '5+ Years' },
    images: [
      { url: 'https://images.unsplash.com/photo-1529699211952-734e80c4d42b?auto=format&fit=crop&w=800&q=80', alt: 'Wooden Chess Set' },
      { url: 'https://images.unsplash.com/photo-1586165368502-1bad197a6461?auto=format&fit=crop&w=800&q=80', alt: 'Chess Pieces' }
    ]
  },
  {
    title: 'NomadPack 28L Water-Resistant Tech & Laptop Backpack',
    slug: 'nomadpack-28l-laptop-backpack',
    brand: 'NomadPack',
    categorySlug: 'accessories',
    sku: 'ADK-AC-9001',
    price: 2999,
    discountPercent: 37,
    stock: 82,
    soldCount: 510,
    isFeatured: true,
    isTrending: true,
    isBestSeller: true,
    isSpecialOffer: true,
    description:
      'Ergonomic 28L commuter backpack with padded 16-inch laptop sleeve, external USB pass-through port, luggage strap, and anti-theft rear pocket.',
    highlights: [
      'Fits laptops up to 16 inches safely',
      'Water-repellent 900D ballistic polyester',
      'Breathable air-mesh padded back panel'
    ],
    specifications: { Capacity: '28 Litres', LaptopSlot: 'Up to 16"', Material: '900D Polyester', Warranty: '18 Months' },
    images: [
      { url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80', alt: 'NomadPack Backpack' },
      { url: 'https://images.unsplash.com/photo-1581605405669-fcdf81165afa?auto=format&fit=crop&w=800&q=80', alt: 'Backpack Compartment' }
    ]
  },
  {
    title: 'AeroShade Polarized UV400 Wayfarer Sunglasses',
    slug: 'aeroshade-polarized-wayfarer-sunglasses',
    brand: 'AeroShade',
    categorySlug: 'accessories',
    sku: 'ADK-AC-9002',
    price: 1499,
    discountPercent: 40,
    stock: 94,
    soldCount: 345,
    isFeatured: false,
    isTrending: true,
    isSpecialOffer: true,
    description:
      'TAC polarized UV400 glare-cutting lenses housed in lightweight matte TR90 frames, shipped with hard zipper case and microfiber cloth.',
    highlights: [
      '100% UVA/UVB (UV400) polarized glare filter',
      'Flexible impact-resistant TR90 frame',
      'Includes hard case & cleaning cloth'
    ],
    specifications: { Lens: 'TAC Polarized UV400', Frame: 'Matte TR90', Weight: '24g' },
    images: [
      { url: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80', alt: 'Wayfarer Sunglasses' },
      { url: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80', alt: 'Sunglasses Front' }
    ]
  },
  {
    title: 'VoltLink 100W Braided USB-C to USB-C Fast Charging Cable (2m, Pack of 2)',
    slug: 'voltlink-100w-usbc-cable-2m-pack2',
    brand: 'VoltLink',
    categorySlug: 'accessories',
    sku: 'ADK-AC-9003',
    price: 999,
    discountPercent: 35,
    stock: 160,
    soldCount: 620,
    isFeatured: false,
    isTrending: false,
    isBestSeller: true,
    isSpecialOffer: false,
    description:
      'E-Marker chip equipped 100W Power Delivery nylon-braided USB-C cables tested for 25,000+ bends, compatible with laptops, tablets, and phones.',
    highlights: [
      'Supports up to 100W (20V/5A) USB-C PD fast charging',
      'Double-braided aramid-reinforced nylon jacket',
      '480Mbps data sync'
    ],
    specifications: { Length: '2 Meters x 2', PowerRating: '100W PD', Connector: 'USB-C to USB-C' },
    images: [
      { url: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80', alt: 'USB-C Fast Cable' },
      { url: 'https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?auto=format&fit=crop&w=800&q=80', alt: 'Tech Accessories' }
    ]
  },
  {
    title: 'CraftHide RFID-Blocking Full-Grain Leather Bifold Wallet',
    slug: 'crafthide-rfid-leather-bifold-wallet',
    brand: 'CraftHide',
    categorySlug: 'accessories',
    sku: 'ADK-AC-9004',
    price: 1599,
    discountPercent: 31,
    stock: 68,
    soldCount: 280,
    isFeatured: true,
    isTrending: false,
    isSpecialOffer: false,
    description:
      'Slim vegetable-tanned full-grain leather bifold wallet with built-in RFID shielding, 8 card slots, and twin currency compartments.',
    highlights: [
      '100% Full-grain genuine leather that develops rich patina',
      '13.56 MHz RFID blocking lining',
      'Gift-ready presentation box'
    ],
    specifications: { Material: 'Full-Grain Leather', CardSlots: '8 + 2 Hidden', RFIDProtection: 'Yes' },
    images: [
      { url: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80', alt: 'Leather Bifold Wallet' },
      { url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80', alt: 'Everyday Carry' }
    ]
  }
];

export async function seedDatabase({ silent = false, skipBackup = false } = {}) {
  const log = (...args) => {
    if (!silent) console.log(...args);
  };

  if (!skipBackup) {
    await backupDatabase({ silent });
  }

  // 1. Preserve existing categories by slug and merge missing subcategories/metadata; insert missing 21
  const existingCategories = await Category.find({});
  const existingCatMap = new Map(existingCategories.map((c) => [c.slug, c]));
  const categoryMap = new Map();
  const catsToInsert = [];

  for (const cat of CATEGORIES_30) {
    const existing = existingCatMap.get(cat.slug);
    if (!existing) {
      catsToInsert.push(cat);
    } else {
      const existingSubSlugs = new Set((existing.subcategories || []).map((s) => s.slug));
      const newSubs = cat.subcategories.filter((s) => !existingSubSlugs.has(s.slug));
      let dirty = false;
      if (newSubs.length > 0) {
        existing.subcategories.push(...newSubs);
        dirty = true;
      }
      if (!existing.bannerImage && cat.bannerImage) {
        existing.bannerImage = cat.bannerImage;
        dirty = true;
      }
      if ((!existing.icon || existing.icon === 'Package') && cat.icon) {
        existing.icon = cat.icon;
        dirty = true;
      }
      if (dirty) await existing.save();
      categoryMap.set(cat.slug, existing._id);
    }
  }

  let createdCategories = 0;
  if (catsToInsert.length > 0) {
    const insertedCats = await Category.insertMany(catsToInsert, { ordered: false });
    createdCategories = insertedCats.length;
    insertedCats.forEach((c) => categoryMap.set(c.slug, c._id));
  }
  log(`[SEED] Verified ${categoryMap.size} categories (${createdCategories} newly created).`);

  // 2. Non-destructively insert missing products & enrich missing subcategory tags on existing ones
  const allProducts = [...ORIGINAL_36_PRODUCTS, ...EXPANSION_PRODUCTS];
  const existingProducts = await Product.find({});
  const bySlug = new Map(existingProducts.map((p) => [p.slug, p]));
  const bySku = new Map(existingProducts.map((p) => [p.sku, p]));

  const toInsert = [];
  const productDocs = [];

  for (const item of allProducts) {
    const { categorySlug, ...rest } = item;
    const categoryId = categoryMap.get(categorySlug);
    const subInfo = EXISTING_PRODUCT_SUBCATEGORIES[rest.slug] || {};
    const subcategory = rest.subcategory || subInfo.subcategory || '';
    const subcategoryName = rest.subcategoryName || subInfo.subcategoryName || '';

    const existing = bySlug.get(rest.slug) || bySku.get(rest.sku);
    if (!existing) {
      const sellingPrice = Math.max(0, Math.round(rest.price * (1 - (rest.discountPercent || 0) / 100)));
      toInsert.push({
        ...rest,
        category: categoryId,
        subcategory,
        subcategoryName,
        sellingPrice,
        isActive: true
      });
    } else {
      let dirty = false;
      if (!existing.subcategory && subcategory) {
        existing.subcategory = subcategory;
        existing.subcategoryName = subcategoryName;
        dirty = true;
      }
      if (rest.isBestSeller && !existing.isBestSeller) {
        existing.isBestSeller = true;
        dirty = true;
      }
      if (dirty) await existing.save();
      productDocs.push(existing);
    }
  }

  let createdProducts = 0;
  if (toInsert.length > 0) {
    const inserted = await Product.insertMany(toInsert, { ordered: false });
    createdProducts = inserted.length;
    productDocs.push(...inserted);
  }
  log(`[SEED] Verified ${productDocs.length} catalog products (${createdProducts} newly inserted).`);

  // 3. Ensure demo admin and customer accounts exist without modifying existing users
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@12345';
  const customerPassword = process.env.SEED_CUSTOMER_PASSWORD || 'Customer@12345';

  let adminUser = await User.findOne({ email: 'admin@adkart.in' });
  if (!adminUser) {
    adminUser = await User.create({
      name: 'ADKart Store Admin',
      email: 'admin@adkart.in',
      passwordHash: adminPassword,
      phone: '9876543210',
      role: 'admin'
    });
  }

  let customerUser = await User.findOne({ email: 'customer@adkart.in' });
  if (!customerUser) {
    customerUser = await User.create({
      name: 'Aarav Sharma',
      email: 'customer@adkart.in',
      passwordHash: customerPassword,
      phone: '9845012345',
      role: 'customer'
    });
  }

  const existingAddress = await Address.findOne({ user: customerUser._id });
  if (!existingAddress) {
    const addr = await Address.create({
      user: customerUser._id,
      fullName: 'Aarav Sharma',
      phone: '9845012345',
      pincode: '560001',
      addressLine1: '42, MG Road, Indiranagar',
      addressLine2: 'Near Metro Station',
      landmark: 'Opposite City Park',
      city: 'Bengaluru',
      state: 'Karnataka',
      addressType: 'Home',
      isDefault: true
    });
    customerUser.defaultAddress = addr._id;
    await customerUser.save();
  }

  const sampleReviews = [
    {
      slug: 'soundpulse-anc-wireless-headphones',
      rating: 5,
      title: 'Incredible ANC and battery life',
      comment: 'Used these on two domestic flights and daily commutes. Very comfortable clamping force and crisp vocals.'
    },
    {
      slug: 'chefcraft-triply-stainless-kadhai',
      rating: 5,
      title: 'Heats evenly without burning',
      comment: 'Heavy bottom tri-ply construction feels built to last. Works flawlessly on both induction and gas.'
    },
    {
      slug: 'keycraft-pro-75-mechanical-keyboard',
      rating: 5,
      title: 'Tactile typing bliss',
      comment: 'Solid wireless stability and satisfying acoustics straight out of the box.'
    },
    {
      slug: 'skyvoyager-polycarbonate-cabin-trolley-55cm',
      rating: 5,
      title: 'Glides smoothly through airports',
      comment: 'Super lightweight cabin spinner and sturdy TSA lock.'
    }
  ];

  for (const rev of sampleReviews) {
    const prod = productDocs.find((p) => p.slug === rev.slug);
    if (!prod) continue;
    const exists = await Review.findOne({ product: prod._id, user: customerUser._id });
    if (!exists) {
      await Review.create({
        product: prod._id,
        user: customerUser._id,
        rating: rev.rating,
        title: rev.title,
        comment: rev.comment,
        isVerifiedPurchase: true
      });
    }
  }

  log('[SEED] 30-category expansion seeding complete.');
  return {
    categories: categoryMap.size,
    createdCategories,
    products: productDocs.length,
    createdProducts,
    adminEmail: adminUser.email,
    customerEmail: customerUser.email
  };
}

const isDirectExecution =
  process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop());

if (isDirectExecution) {
  (async () => {
    try {
      if (!env.mongoUri) {
        console.error('[SEED] Cannot seed: MONGO_URI is not set in server/.env');
        process.exit(1);
      }
      await connectDB();
      await seedDatabase();
      await mongoose.disconnect();
      process.exit(0);
    } catch (error) {
      console.error('[SEED] Failed:', error);
      process.exit(1);
    }
  })();
}
