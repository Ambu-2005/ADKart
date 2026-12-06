export const CHOCOLATES_SWEETS_CATEGORY = {
  name: 'Chocolates & Sweets',
  slug: 'chocolates-sweets',
  description:
    'Signature milk chocolates, dark cocoa bars, hazelnut pralines, crispy wafers, caramel nougat treats, and gifting packs.',
  icon: 'Candy',
  image: '/images/chocolates/ferrero-rocher.jpg',
  bannerImage: '/images/chocolates/hazelnut-brownie.jpg',
  isFeatured: true,
  isTrending: true,
  displayOrder: 32,
  subcategories: [
    {
      name: 'Silk & Milk Chocolate',
      slug: 'silk-and-milk',
      description: 'Creamy milk bars, Dairy Milk Silk, Galaxy & Hershey’s bars.',
      image: '/images/chocolates/silk-roasted-almond.jpg',
      displayOrder: 1,
      isActive: true
    },
    {
      name: 'Dark Chocolate',
      slug: 'dark-chocolate',
      description: 'Rich cocoa bars including Amul Dark Chocolate & Cadbury Bournville.',
      image: '/images/chocolates/amul-dark-chocolate.jpg',
      displayOrder: 2,
      isActive: true
    },
    {
      name: 'Wafers, Caramel & Pralines',
      slug: 'wafers-caramel-pralines',
      description: 'Ferrero Rocher, KitKat, Snickers, 5 Star, Fuse & artisan bars.',
      image: '/images/chocolates/kitkat.jpg',
      displayOrder: 3,
      isActive: true
    },
    {
      name: 'Kids & Candy Chocolates',
      slug: 'kids-and-candy',
      description: 'Kinder Joy, Milkybar & Cadbury Gems fun packs.',
      image: '/images/chocolates/kinder-joy.jpg',
      displayOrder: 4,
      isActive: true
    }
  ]
};

export const CHOCOLATES_15_PRODUCTS = [
  {
    title: 'Hazelnut Brownie Chocolate',
    slug: 'adkart-hazelnut-brownie-chocolate',
    brand: 'ADKart',
    subcategory: 'wafers-caramel-pralines',
    subcategoryName: 'Wafers, Caramel & Pralines',
    sku: 'ADK-CHS-2001',
    price: 160,
    discountPercent: 15,
    weightGrams: 75,
    weightVariants: [
      { label: '75g Bar', weightGrams: 75, price: 160, sellingPrice: 136, sku: 'ADK-CHS-2001-75' },
      { label: '150g Twin Pack', weightGrams: 150, price: 310, sellingPrice: 264, sku: 'ADK-CHS-2001-150' }
    ],
    stock: 85,
    soldCount: 410,
    ratingAverage: 4.8,
    reviewCount: 94,
    isFeatured: true,
    isTrending: true,
    isBestSeller: true,
    isSpecialOffer: true,
    description:
      'House-crafted ADKart artisan hazelnut brownie chocolate blending dark cocoa fudge brownie inclusions with roasted hazelnuts.',
    highlights: [
      'House-crafted ADKart Kitchens 75g chocolate bar',
      'Rich cocoa fudge brownie chunks with roasted hazelnuts',
      'Balanced bittersweet cocoa and toasted nut finish'
    ],
    specifications: { Brand: 'ADKart', Weight: '75g', Flavour: 'Hazelnut Brownie', Dietary: 'Vegetarian' },
    ingredients: 'Refer to individual ADKart artisanal pack label for exact batch formulation.',
    allergens: 'Contains Milk & Hazelnuts (Tree Nuts). May contain Wheat and Soy.',
    tags: ['chocolates-sweets', 'hazelnut', 'brownie', 'adkart'],
    images: [{ url: '/images/chocolates/hazelnut-brownie.jpg', alt: 'ADKart Hazelnut Brownie Chocolate 75g' }]
  },
  {
    title: 'Cadbury Dairy Milk Silk Roasted Almond',
    slug: 'chocolates-silk-roasted-almond',
    brand: 'Cadbury',
    subcategory: 'silk-and-milk',
    subcategoryName: 'Silk & Milk Chocolate',
    sku: 'ADK-CHS-2002',
    price: 215,
    discountPercent: 12,
    weightGrams: 143,
    weightVariants: [
      { label: '55g Bar', weightGrams: 55, price: 95, sellingPrice: 86, sku: 'ADK-CHS-2002-55' },
      { label: '143g Bar', weightGrams: 143, price: 215, sellingPrice: 189, sku: 'ADK-CHS-2002-143' }
    ],
    stock: 92,
    soldCount: 720,
    ratingAverage: 4.9,
    reviewCount: 285,
    isFeatured: true,
    isTrending: true,
    isBestSeller: true,
    isSpecialOffer: false,
    description:
      'Indulgent Cadbury Dairy Milk Silk chocolate crafted with creamy milk solids and crunchy roasted almonds.',
    highlights: [
      'Smooth Silk milk chocolate with whole roasted almond pieces',
      '25%* milk solids formulation for rich melt-in-mouth texture',
      'Suitable for vegetarians'
    ],
    specifications: { Brand: 'Cadbury', Weight: '143g', Flavour: 'Roasted Almond', CountryOfOrigin: 'India' },
    ingredients:
      'Sugar, Milk Solids (25%*), Roasted Almonds, Cocoa Butter, Cocoa Solids, Emulsifiers (INS 442, INS 476), Flavouring Substances.',
    allergens: 'Contains Milk and Almonds. May contain Wheat, Soy and other Tree Nuts.',
    tags: ['chocolates-sweets', 'cadbury', 'silk', 'almond'],
    images: [{ url: '/images/chocolates/silk-roasted-almond.jpg', alt: 'Cadbury Dairy Milk Silk Roasted Almond 143g' }]
  },
  {
    title: 'Ferrero Rocher',
    slug: 'chocolates-ferrero-rocher-t16',
    brand: 'Ferrero',
    subcategory: 'wafers-caramel-pralines',
    subcategoryName: 'Wafers, Caramel & Pralines',
    sku: 'ADK-CHS-2003',
    price: 799,
    discountPercent: 10,
    weightGrams: 200,
    weightVariants: [
      { label: '37.5g (3 Pcs)', weightGrams: 38, price: 169, sellingPrice: 155, sku: 'ADK-CHS-2003-3' },
      { label: '200g (16 Pcs Box)', weightGrams: 200, price: 799, sellingPrice: 719, sku: 'ADK-CHS-2003-16' }
    ],
    stock: 54,
    soldCount: 610,
    ratingAverage: 4.9,
    reviewCount: 418,
    isFeatured: true,
    isTrending: true,
    isBestSeller: true,
    isSpecialOffer: true,
    description:
      'Whole roasted hazelnut dipped in smooth velvety filling inside a crisp wafer shell covered with milk chocolate and chopped hazelnuts.',
    highlights: [
      '16 individually gold-foiled hazelnut praline spheres (200g)',
      '28.5% roasted hazelnuts with creamy chocolate hazelnut centre',
      'Signature transparent presentation box for festive gifting'
    ],
    specifications: { Brand: 'Ferrero', Weight: '200g', PackSize: '16 Pieces', Dietary: 'Vegetarian' },
    ingredients:
      'Milk Chocolate (30%) [Sugar, Cocoa Butter, Cocoa Mass, Skimmed Milk Powder, Anhydrous Milkfat, Emulsifier: Lecithin (Soya/INS 322), Vanillin], Hazelnuts (28.5%), Sugar, Palm Oil, Refined Wheat Flour (Maida), Whey Powder, Low-fat Cocoa Powder, Raising Agent (INS 500ii), Salt.',
    allergens: 'Contains Milk, Hazelnuts (Tree Nuts), Wheat (Gluten), and Soy.',
    tags: ['chocolates-sweets', 'ferrero', 'rocher', 'praline', 'gifting'],
    images: [{ url: '/images/chocolates/ferrero-rocher.jpg', alt: 'Ferrero Rocher Fine Hazelnut Chocolates 200g Box' }]
  },
  {
    title: 'Amul Dark Chocolate',
    slug: 'chocolates-amul-dark-chocolate-150g',
    brand: 'Amul',
    subcategory: 'dark-chocolate',
    subcategoryName: 'Dark Chocolate',
    sku: 'ADK-CHS-2004',
    price: 200,
    discountPercent: 10,
    weightGrams: 150,
    weightVariants: [
      { label: '125g Bar', weightGrams: 125, price: 165, sellingPrice: 149, sku: 'ADK-CHS-2004-125' },
      { label: '150g Bar', weightGrams: 150, price: 200, sellingPrice: 180, sku: 'ADK-CHS-2004-150' }
    ],
    stock: 110,
    soldCount: 840,
    ratingAverage: 4.7,
    reviewCount: 512,
    isFeatured: true,
    isTrending: false,
    isBestSeller: true,
    isSpecialOffer: false,
    description:
      'Amul 55% Rich Cocoa Dark Chocolate crafted with pure cocoa butter and zero added vegetable fats for bold, smooth dark taste.',
    highlights: [
      'Made with pure cocoa butter (zero vegetable fat)',
      '55% dark cocoa solids in a 150g family block',
      'Rich bitter-sweet chocolate for snacking & baking'
    ],
    specifications: { Brand: 'Amul', Weight: '150g', CocoaContent: '55% Rich Dark', CountryOfOrigin: 'India' },
    ingredients:
      'Sugar, Cocoa Butter, Cocoa Solids, Permitted Emulsifiers (INS 322, INS 476), Artificial Flavouring Substances (Cocoa and Vanilla).',
    allergens: 'Manufactured on shared lines; may contain traces of Milk Solids and Tree Nuts (verify batch label).',
    tags: ['chocolates-sweets', 'amul', 'dark-chocolate', 'cocoa'],
    images: [{ url: '/images/chocolates/amul-dark-chocolate.jpg', alt: 'Amul Dark Chocolate 150g Bar' }]
  },
  {
    title: 'Cadbury Dairy Milk Silk Hazelnut',
    slug: 'chocolates-silk-hazelnut-143g',
    brand: 'Cadbury',
    subcategory: 'silk-and-milk',
    subcategoryName: 'Silk & Milk Chocolate',
    sku: 'ADK-CHS-2005',
    price: 225,
    discountPercent: 12,
    weightGrams: 143,
    weightVariants: [
      { label: '58g Bar', weightGrams: 58, price: 110, sellingPrice: 98, sku: 'ADK-CHS-2005-58' },
      { label: '143g Bar', weightGrams: 143, price: 225, sellingPrice: 198, sku: 'ADK-CHS-2005-143' }
    ],
    stock: 66,
    soldCount: 530,
    ratingAverage: 4.8,
    reviewCount: 214,
    isFeatured: false,
    isTrending: true,
    isBestSeller: false,
    isSpecialOffer: true,
    description:
      'Velvety Cadbury Dairy Milk Silk combined with crisp roasted hazelnut pieces for rich European-inspired nuttiness.',
    highlights: [
      '143g Silk Hazelnut bar studded with roasted hazelnuts',
      'Ultra-creamy Dairy Milk Silk milk chocolate base',
      'Vegetarian friendly'
    ],
    specifications: { Brand: 'Cadbury', Weight: '143g', Flavour: 'Hazelnut', CountryOfOrigin: 'India' },
    ingredients:
      'Sugar, Milk Solids, Roasted Hazelnuts, Cocoa Butter, Cocoa Solids, Emulsifiers (INS 442, INS 476), Natural, Nature Identical & Artificial Flavouring Substances.',
    allergens: 'Contains Milk and Hazelnuts. May contain Wheat, Soy & other Tree Nuts.',
    tags: ['chocolates-sweets', 'cadbury', 'silk', 'hazelnut'],
    images: [{ url: '/images/chocolates/silk-hazelnut.jpg', alt: 'Cadbury Dairy Milk Silk Hazelnut 143g Bar' }]
  },
  {
    title: 'Kinder Joy',
    slug: 'chocolates-kinder-joy-20g',
    brand: 'Kinder',
    subcategory: 'kids-and-candy',
    subcategoryName: 'Kids & Candy Chocolates',
    sku: 'ADK-CHS-2006',
    price: 50,
    discountPercent: 6,
    weightGrams: 20,
    weightVariants: [
      { label: '20g Single Egg', weightGrams: 20, price: 50, sellingPrice: 47, sku: 'ADK-CHS-2006-20' },
      { label: '60g Pack of 3', weightGrams: 60, price: 150, sellingPrice: 138, sku: 'ADK-CHS-2006-60' }
    ],
    stock: 130,
    soldCount: 780,
    ratingAverage: 4.7,
    reviewCount: 342,
    isFeatured: false,
    isTrending: true,
    isBestSeller: true,
    isSpecialOffer: false,
    description:
      'Two delicious milky and cocoa cream layers topped with two crispy wafer balls coated with cocoa, plus a surprise toy in the other half.',
    highlights: [
      '20g twin-half treat: milky cocoa cream + crispy wafer bites',
      'Includes hygienic spoon and surprise toy collectible',
      'Vegetarian friendly'
    ],
    specifications: { Brand: 'Kinder', Weight: '20g', PackType: 'Treat + Surprise Toy', CountryOfOrigin: 'India' },
    ingredients:
      'Sugar, Palmolein, Skimmed Cow Milk Powder (19.5%), Palm Oil, Low Fat Cocoa Powder (4%), Refined Wheat Flour (Maida), Wheat Starch, Barley Malt Extract, Soy Lecithin (INS 322), Whey Protein Concentrate, Sunflower Oil, Salt, Flavouring.',
    allergens: 'Contains Milk, Gluten (Wheat, Barley), and Soy.',
    tags: ['chocolates-sweets', 'kinder-joy', 'kids', 'treat'],
    images: [{ url: '/images/chocolates/kinder-joy.jpg', alt: 'Kinder Joy Crispy Milky & Cocoa Treat 20g' }]
  },
  {
    title: 'Cadbury Bournville Dark Chocolate',
    slug: 'chocolates-cadbury-bournville-80g',
    brand: 'Cadbury',
    subcategory: 'dark-chocolate',
    subcategoryName: 'Dark Chocolate',
    sku: 'ADK-CHS-2007',
    price: 110,
    discountPercent: 10,
    weightGrams: 80,
    weightVariants: [
      { label: '30g Bar', weightGrams: 30, price: 45, sellingPrice: 42, sku: 'ADK-CHS-2007-30' },
      { label: '80g Bar', weightGrams: 80, price: 110, sellingPrice: 99, sku: 'ADK-CHS-2007-80' }
    ],
    stock: 76,
    soldCount: 495,
    ratingAverage: 4.8,
    reviewCount: 224,
    isFeatured: true,
    isTrending: false,
    isBestSeller: false,
    isSpecialOffer: false,
    description:
      'Cadbury Bournville Rich Cocoa Dark Chocolate blended from finely roasted cocoa beans for intense dark chocolate depth.',
    highlights: [
      '80g fine dark chocolate bar crafted for dark cocoa lovers',
      '100% sustainably sourced cocoa under Cocoa Life',
      'Deep cocoa aroma with crisp snap'
    ],
    specifications: { Brand: 'Cadbury', Weight: '80g', Flavour: 'Rich Cocoa Dark', CountryOfOrigin: 'India' },
    ingredients:
      'Sugar, Cocoa Butter, Cocoa Solids, Milk Solids, Emulsifiers (INS 442, INS 476), Nature-Identical Flavouring Substances.',
    allergens: 'Contains Milk. May contain Tree Nuts and Soy.',
    tags: ['chocolates-sweets', 'cadbury', 'bournville', 'dark-chocolate'],
    images: [{ url: '/images/chocolates/bournville.jpg', alt: 'Cadbury Bournville Rich Cocoa Dark Chocolate 80g' }]
  },
  {
    title: 'KitKat',
    slug: 'chocolates-nestle-kitkat-38g',
    brand: 'Nestlé',
    subcategory: 'wafers-caramel-pralines',
    subcategoryName: 'Wafers, Caramel & Pralines',
    sku: 'ADK-CHS-2008',
    price: 30,
    discountPercent: 7,
    weightGrams: 39,
    weightVariants: [
      { label: '12.8g (2 Fingers)', weightGrams: 13, price: 10, sellingPrice: 10, sku: 'ADK-CHS-2008-13' },
      { label: '38.5g (4 Fingers)', weightGrams: 39, price: 30, sellingPrice: 28, sku: 'ADK-CHS-2008-39' }
    ],
    stock: 190,
    soldCount: 960,
    ratingAverage: 4.8,
    reviewCount: 640,
    isFeatured: true,
    isTrending: true,
    isBestSeller: true,
    isSpecialOffer: false,
    description:
      'Iconic 4-finger crispy baked wafer covered in smooth Nestlé milk chocolate — crafted for an anytime light break.',
    highlights: [
      'Classic 4-finger 38.5g crispy wafer chocolate bar',
      'Crisp oven-baked wafer layers coated in milk chocolate',
      'Vegetarian friendly'
    ],
    specifications: { Brand: 'Nestlé', Weight: '38.5g', Format: '4-Finger Wafer Bar', CountryOfOrigin: 'India' },
    ingredients:
      'Sugar, Milk Solids (16.2%), Fractionated Vegetable Fat, Hydrogenated Vegetable Fats, Refined Wheat Flour (Maida), Cocoa Solids (4.5%), Soya Lecithin, Yeast, Raising Agent (500ii), Flavourings, Iodised Salt.',
    allergens: 'Contains Wheat, Milk, Sesame, and Soy. May contain Tree Nuts and Peanuts.',
    tags: ['chocolates-sweets', 'nestle', 'kitkat', 'wafer'],
    images: [{ url: '/images/chocolates/kitkat.jpg', alt: 'Nestlé KitKat 4-Finger Crispy Wafer Bar 38.5g' }]
  },
  {
    title: 'Nestlé Milkybar',
    slug: 'chocolates-nestle-milkybar-21g',
    brand: 'Nestlé',
    subcategory: 'kids-and-candy',
    subcategoryName: 'Kids & Candy Chocolates',
    sku: 'ADK-CHS-2009',
    price: 20,
    discountPercent: 5,
    weightGrams: 21,
    weightVariants: [
      { label: '12.5g Pack', weightGrams: 13, price: 10, sellingPrice: 10, sku: 'ADK-CHS-2009-13' },
      { label: '21g Bar', weightGrams: 21, price: 20, sellingPrice: 19, sku: 'ADK-CHS-2009-21' }
    ],
    stock: 175,
    soldCount: 690,
    ratingAverage: 4.7,
    reviewCount: 318,
    isFeatured: false,
    isTrending: true,
    isBestSeller: false,
    isSpecialOffer: false,
    description:
      'Creamy white Milkybar tablet crafted with 35% milk solids as its core ingredient for gentle, smooth milk sweetness.',
    highlights: [
      '21g Milkybar tablet rich in milk solids (35%)',
      'Zero added artificial colours or preservatives',
      'Vegetarian friendly'
    ],
    specifications: { Brand: 'Nestlé', Weight: '21g', Flavour: 'Creamy White Milkybar', CountryOfOrigin: 'India' },
    ingredients:
      'Milk Solids (35%), Sugar, Hydrogenated Vegetable Fats, Fractionated Vegetable Fat, Emulsifier (Soya Lecithin), Nature-Identical Flavouring Substance.',
    allergens: 'Contains Milk, Soy, and Sesame. May contain Oats, Wheat, Barley, and Nuts.',
    tags: ['chocolates-sweets', 'nestle', 'milkybar', 'white-chocolate'],
    images: [{ url: '/images/chocolates/milkybar.jpg', alt: 'Nestlé Milkybar Creamy White Bar 21g' }]
  },
  {
    title: 'Cadbury 5 Star',
    slug: 'chocolates-cadbury-5-star-35g',
    brand: 'Cadbury',
    subcategory: 'wafers-caramel-pralines',
    subcategoryName: 'Wafers, Caramel & Pralines',
    sku: 'ADK-CHS-2010',
    price: 20,
    discountPercent: 5,
    weightGrams: 35,
    weightVariants: [
      { label: '19.5g Bar', weightGrams: 20, price: 10, sellingPrice: 10, sku: 'ADK-CHS-2010-20' },
      { label: '35.2g Bar', weightGrams: 35, price: 20, sellingPrice: 19, sku: 'ADK-CHS-2010-35' }
    ],
    stock: 210,
    soldCount: 870,
    ratingAverage: 4.7,
    reviewCount: 405,
    isFeatured: false,
    isTrending: true,
    isBestSeller: true,
    isSpecialOffer: false,
    description:
      'Chewy caramel and fluffy chocolate-nougat core wrapped inside rich Cadbury milk chocolate for indulgent slow chewing.',
    highlights: [
      '35.2g chewy caramel & nougat milk chocolate bar',
      'Rich golden caramel layer wrapped in Cadbury chocolate',
      'Vegetarian friendly'
    ],
    specifications: { Brand: 'Cadbury', Weight: '35.2g', Flavour: 'Caramel & Nougat', CountryOfOrigin: 'India' },
    ingredients:
      'Sugar, Liquid Glucose, Milk Solids, Invert Sugar, Hydrogenated Oil, Cocoa Butter, Cocoa Solids, Fractionated Fat, Emulsifiers (442, 471, 476), Hydrolyzed Vegetable Protein, Salt, Caramel & Vanilla Flavours.',
    allergens: 'Contains Milk, Soy, and Sulphites. May contain Peanut, Wheat, Barley, and Tree Nuts.',
    tags: ['chocolates-sweets', 'cadbury', '5-star', 'caramel'],
    images: [{ url: '/images/chocolates/five-star.jpg', alt: 'Cadbury 5 Star Caramel & Nougat Bar 35.2g' }]
  },
  {
    title: 'Snickers',
    slug: 'chocolates-snickers-40g',
    brand: 'Snickers',
    subcategory: 'wafers-caramel-pralines',
    subcategoryName: 'Wafers, Caramel & Pralines',
    sku: 'ADK-CHS-2011',
    price: 45,
    discountPercent: 9,
    weightGrams: 40,
    weightVariants: [
      { label: '25g Hunger Bar', weightGrams: 25, price: 20, sellingPrice: 19, sku: 'ADK-CHS-2011-25' },
      { label: '40g Full Bar', weightGrams: 40, price: 45, sellingPrice: 41, sku: 'ADK-CHS-2011-40' }
    ],
    stock: 150,
    soldCount: 810,
    ratingAverage: 4.8,
    reviewCount: 470,
    isFeatured: true,
    isTrending: true,
    isBestSeller: true,
    isSpecialOffer: true,
    description:
      'Packed with roasted peanuts, soft nougat, and rich caramel smothered in creamy milk chocolate to satisfy hunger cravings.',
    highlights: [
      '40g Peanut Caramel Nougat bar (Indian egg-free vegetarian recipe)',
      'Loaded with roasted crunchy peanuts & golden caramel',
      'Quick energy snack for work, travel & study'
    ],
    specifications: { Brand: 'Snickers', Weight: '40g', Dietary: 'Vegetarian (Egg-Free)', CountryOfOrigin: 'India' },
    ingredients:
      'Milk Chocolate (Sugar, Cocoa Butter, Cocoa Mass, Skimmed Milk Powder, Lactose, Milk Fat, Whey Powder, Soya Lecithin, Vanilla Extract), Centre Filling (Peanuts, Glucose Syrup, Sugar, Palm Fat, Skim Milk Powder, Salt, Milk Protein).',
    allergens: 'Contains Peanuts, Milk, and Soy. May contain Tree Nuts and Gluten-containing cereals.',
    tags: ['chocolates-sweets', 'snickers', 'peanut', 'caramel'],
    images: [{ url: '/images/chocolates/snickers.jpg', alt: 'Snickers Peanut Caramel Chocolate Bar 40g' }]
  },
  {
    title: 'Cadbury Fuse',
    slug: 'chocolates-cadbury-fuse-43g',
    brand: 'Cadbury',
    subcategory: 'wafers-caramel-pralines',
    subcategoryName: 'Wafers, Caramel & Pralines',
    sku: 'ADK-CHS-2012',
    price: 40,
    discountPercent: 10,
    weightGrams: 43,
    weightVariants: [
      { label: '23g Pack', weightGrams: 23, price: 20, sellingPrice: 18, sku: 'ADK-CHS-2012-23' },
      { label: '43g Bar', weightGrams: 43, price: 40, sellingPrice: 36, sku: 'ADK-CHS-2012-43' }
    ],
    stock: 125,
    soldCount: 540,
    ratingAverage: 4.7,
    reviewCount: 196,
    isFeatured: false,
    isTrending: false,
    isBestSeller: false,
    isSpecialOffer: false,
    description:
      'Fusion of crunchy roasted peanuts, sweet caramel, and rich chocolate fudge coated generously in Cadbury milk chocolate.',
    highlights: [
      '43g nutty caramel & fudge fusion bar',
      '72% peanut-caramel-fudge centre wrapped in 28% milk chocolate',
      'Vegetarian friendly'
    ],
    specifications: { Brand: 'Cadbury', Weight: '43g', Flavour: 'Peanut, Caramel & Fudge', CountryOfOrigin: 'India' },
    ingredients:
      'Centre Filling (72%: Peanuts, Sugar, Interesterified Vegetable Fat, Liquid Glucose, Milk Solids, Hydrogenated Vegetable Oil, Cocoa Solids, Invert Sugar, Salt, Emulsifiers 322/471), Milk Chocolate (28%: Sugar, Cocoa Butter, Milk Solids, Cocoa Solids, Emulsifiers 442/476).',
    allergens: 'Contains Milk, Peanut, Soy, and Sulphites. May contain Wheat, Barley, and Tree Nuts.',
    tags: ['chocolates-sweets', 'cadbury', 'fuse', 'peanut', 'fudge'],
    images: [{ url: '/images/chocolates/fuse.jpg', alt: 'Cadbury Fuse Peanut & Caramel Fudge Bar 43g' }]
  },
  {
    title: 'Cadbury Gems',
    slug: 'chocolates-cadbury-gems-21g',
    brand: 'Cadbury',
    subcategory: 'kids-and-candy',
    subcategoryName: 'Kids & Candy Chocolates',
    sku: 'ADK-CHS-2013',
    price: 20,
    discountPercent: 5,
    weightGrams: 21,
    weightVariants: [
      { label: '7.9g Mini Pack', weightGrams: 8, price: 5, sellingPrice: 5, sku: 'ADK-CHS-2013-8' },
      { label: '20.5g Pouch', weightGrams: 21, price: 20, sellingPrice: 19, sku: 'ADK-CHS-2013-21' }
    ],
    stock: 240,
    soldCount: 910,
    ratingAverage: 4.7,
    reviewCount: 380,
    isFeatured: false,
    isTrending: true,
    isBestSeller: true,
    isSpecialOffer: false,
    description:
      'Colourful sugar-coated milk chocolate buttons loved by kids and great for cake decorating and festive snacking.',
    highlights: [
      '20.5g vibrant crunchy-shell chocolate buttons pouch',
      'Smooth chocolaty core inside crisp candy shells',
      'Vegetarian friendly'
    ],
    specifications: { Brand: 'Cadbury', Weight: '20.5g', Format: 'Sugar-Coated Choco Buttons', CountryOfOrigin: 'India' },
    ingredients:
      'Sugar, Hydrogenated Oils, Milk Solids, Cocoa Solids (8%), Refined Wheat Flour, Emulsifiers (414, 442, 476), Permitted Food Colours, Glazing Agent (903), Liquid Glucose, Cocoa Butter, Caramel & Vanilla Flavours.',
    allergens: 'Contains Milk, Wheat (Gluten), and Sulphites. May contain Soy.',
    tags: ['chocolates-sweets', 'cadbury', 'gems', 'candy', 'kids'],
    images: [{ url: '/images/chocolates/gems.jpg', alt: 'Cadbury Gems Colourful Chocolate Buttons 20.5g' }]
  },
  {
    title: 'Galaxy Chocolate',
    slug: 'chocolates-galaxy-smooth-milk-40g',
    brand: 'Galaxy',
    subcategory: 'silk-and-milk',
    subcategoryName: 'Silk & Milk Chocolate',
    sku: 'ADK-CHS-2014',
    price: 50,
    discountPercent: 10,
    weightGrams: 40,
    weightVariants: [
      { label: '30g Bar', weightGrams: 30, price: 40, sellingPrice: 36, sku: 'ADK-CHS-2014-30' },
      { label: '40g Smooth Milk', weightGrams: 40, price: 50, sellingPrice: 45, sku: 'ADK-CHS-2014-40' }
    ],
    stock: 98,
    soldCount: 465,
    ratingAverage: 4.8,
    reviewCount: 178,
    isFeatured: true,
    isTrending: false,
    isBestSeller: false,
    isSpecialOffer: true,
    description:
      'Moulded signature rippled smooth milk chocolate bar designed for slow, silky melting indulgence.',
    highlights: [
      '40g Galaxy Smooth Milk rippled chocolate block',
      'Creamy velvety mouthfeel',
      'Vegetarian friendly'
    ],
    specifications: { Brand: 'Galaxy', Weight: '40g', Flavour: 'Smooth Milk', CountryOfOrigin: 'India' },
    ingredients:
      'Sugar, Milk Solids, Cocoa Butter, Cocoa Solids, Edible Vegetable Fats <5% (Sal Fat, Palm Oil), Emulsifier (INS 322).',
    allergens: 'Contains Milk and Soy. May contain Barley, Wheat, and Tree Nuts.',
    tags: ['chocolates-sweets', 'galaxy', 'smooth-milk', 'chocolate'],
    images: [{ url: '/images/chocolates/galaxy.jpg', alt: 'Galaxy Smooth Milk Chocolate Bar 40g' }]
  },
  {
    title: "Hershey's Chocolate",
    slug: 'chocolates-hersheys-bar-40g',
    brand: "Hershey's",
    subcategory: 'silk-and-milk',
    subcategoryName: 'Silk & Milk Chocolate',
    sku: 'ADK-CHS-2015',
    price: 45,
    discountPercent: 11,
    weightGrams: 40,
    weightVariants: [
      { label: '40g Classic Bar', weightGrams: 40, price: 45, sellingPrice: 40, sku: 'ADK-CHS-2015-40' },
      { label: '90g Share Bar', weightGrams: 90, price: 145, sellingPrice: 129, sku: 'ADK-CHS-2015-90' }
    ],
    stock: 84,
    soldCount: 430,
    ratingAverage: 4.7,
    reviewCount: 164,
    isFeatured: false,
    isTrending: true,
    isBestSeller: false,
    isSpecialOffer: false,
    description:
      "Classic Hershey's creamy milk chocolate bar formulated with rich milk solids (~28%) and roasted cocoa solids (~17.7%).",
    highlights: [
      "40g Hershey's creamy milk & cocoa bar",
      '~28% milk solids with smooth classic cocoa taste',
      'Vegetarian friendly'
    ],
    specifications: { Brand: "Hershey's", Weight: '40g', MilkSolids: '~28%', CountryOfOrigin: 'India' },
    ingredients:
      'Sugar, Milk Solids (~28%), Cocoa Solids (~17.7%), Cocoa Butter, Edible Vegetable Oil (Sunflower and Palm), Emulsifiers (INS 322(i), INS 476).',
    allergens: 'Contains Milk and Soy. May contain Almonds, Hazelnuts, and Wheat.',
    tags: ['chocolates-sweets', 'hersheys', 'milk-chocolate'],
    images: [{ url: '/images/chocolates/hersheys.jpg', alt: "Hershey's Creamy Milk Chocolate Bar 40g" }]
  }
];
