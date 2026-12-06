export const CHOCOLATES_CATEGORY_DEF = {
  name: 'Chocolates',
  slug: 'chocolates',
  description: 'Premium milk, dark, nutty, silk, aerated, and festive Indian chocolate bars & gifting packs.',
  icon: 'Candy',
  image: '/images/cadbury/cadbury-dairy-milk-silk-original.svg',
  bannerImage: '/images/cadbury/cadbury-dairy-milk-original.svg',
  isFeatured: true,
  isTrending: true,
  displayOrder: 31,
  subcategories: [
    {
      name: 'Dairy Milk',
      slug: 'dairy-milk',
      description: 'Classic Dairy Milk, Dairy Milk Silk, Shots, Lickables, Temptations, Bubbly & Minis.',
      image: '/images/cadbury/cadbury-dairy-milk-original.svg',
      displayOrder: 1,
      isActive: true
    },
    {
      name: 'Cadbury',
      slug: 'cadbury',
      description: 'Official Cadbury India chocolate bars, Silk range & treat pouches.',
      image: '/images/cadbury/cadbury-dairy-milk-silk-oreo.svg',
      displayOrder: 2,
      isActive: true
    }
  ]
};

const CLASSIC_INGREDIENTS =
  'Sugar, Milk Solids (22%*), Cocoa Butter, Cocoa Solids, Fractionated Fat (select batches), Emulsifiers (INS 442, INS 476), Natural, Nature Identical and Artificial (Ethyl Vanillin) Flavouring Substances.';
const CLASSIC_ALLERGENS =
  'Contains Milk. May contain Tree Nuts, Wheat, Soy, and Barley depending on manufacturing batch (verify wrapper for exact pack batch).';

const SILK_INGREDIENTS =
  'Sugar, Milk Solids (25%*), Cocoa Butter, Cocoa Solids, Emulsifiers (INS 442, INS 476), Natural, Nature Identical and Artificial (Vanilla) Flavouring Substances.';

export const CADBURY_DAIRY_MILK_PRODUCTS = [
  // Classic Dairy Milk (1-5)
  {
    title: 'Cadbury Dairy Milk Original Milk Chocolate Bar (50g)',
    slug: 'cadbury-dairy-milk-original',
    brand: 'Cadbury',
    categorySlug: 'chocolates',
    subcategory: 'dairy-milk',
    subcategoryName: 'Dairy Milk',
    sku: 'ADK-CDM-1001',
    price: 50,
    discountPercent: 10,
    weightGrams: 50,
    stock: 140,
    soldCount: 890,
    ratingAverage: 4.8,
    reviewCount: 412,
    isFeatured: true,
    isTrending: true,
    isBestSeller: true,
    isSpecialOffer: false,
    collectionGroup: 'Classic Dairy Milk',
    description:
      'The iconic smooth and creamy Cadbury Dairy Milk chocolate bar crafted with a glass and a half of milk in every 227g proportion.',
    highlights: [
      'Net Weight: 50g classic shareable chocolate bar',
      '100% sustainably sourced cocoa (Cocoa Life)',
      'Suitable for vegetarians (Green Dot)',
      'Zero artificial preservatives; smooth melt-in-mouth texture'
    ],
    specifications: {
      Collection: 'Classic Dairy Milk',
      Weight: '50g',
      Type: 'Milk Chocolate Bar',
      Dietary: 'Vegetarian',
      ShelfLife: '12 Months (printed pack)',
      Manufacturer: 'Mondelez India Foods Pvt Ltd'
    },
    ingredients: CLASSIC_INGREDIENTS,
    allergens: CLASSIC_ALLERGENS,
    tags: ['cadbury', 'dairy-milk', 'classic', 'chocolates', 'vegetarian'],
    images: [
      { url: '/images/cadbury/cadbury-dairy-milk-original.svg', alt: 'Cadbury Dairy Milk Original 50g Pack' }
    ]
  },
  {
    title: 'Cadbury Dairy Milk Fruit & Nut Chocolate Bar (36g)',
    slug: 'cadbury-dairy-milk-fruit-and-nut',
    brand: 'Cadbury',
    categorySlug: 'chocolates',
    subcategory: 'dairy-milk',
    subcategoryName: 'Dairy Milk',
    sku: 'ADK-CDM-1002',
    price: 50,
    discountPercent: 8,
    weightGrams: 36,
    stock: 96,
    soldCount: 615,
    ratingAverage: 4.7,
    reviewCount: 248,
    isFeatured: true,
    isTrending: false,
    isBestSeller: true,
    isSpecialOffer: false,
    collectionGroup: 'Classic Dairy Milk',
    description:
      'Classic creamy Cadbury Dairy Milk chocolate enriched with juicy raisins and crunchy cashew nuts for a balanced sweet and nutty crunch.',
    highlights: [
      'Net Weight: 36g Indian market standard bar',
      'Loaded with real raisins and cashew pieces',
      'Classic Dairy Milk cocoa & milk solids base',
      'Vegetarian friendly'
    ],
    specifications: {
      Collection: 'Classic Dairy Milk',
      Weight: '36g',
      Flavour: 'Fruit & Nut (Raisins & Cashews)',
      Dietary: 'Vegetarian',
      CountryOfOrigin: 'India'
    },
    ingredients:
      'Sugar, Milk Solids, Raisins, Cocoa Butter, Cashews, Cocoa Solids, Emulsifiers (INS 442, INS 476), Added Flavouring Substances.',
    allergens: 'Contains Milk, Tree Nuts (Cashews) & Sulphites. May contain Wheat, Soy & other Tree Nuts.',
    tags: ['cadbury', 'dairy-milk', 'classic', 'fruit-and-nut', 'chocolates'],
    images: [
      { url: '/images/cadbury/cadbury-dairy-milk-fruit-and-nut.svg', alt: 'Cadbury Dairy Milk Fruit & Nut 36g Pack' }
    ]
  },
  {
    title: 'Cadbury Dairy Milk Roast Almond Chocolate Bar (36g)',
    slug: 'cadbury-dairy-milk-roast-almond',
    brand: 'Cadbury',
    categorySlug: 'chocolates',
    subcategory: 'dairy-milk',
    subcategoryName: 'Dairy Milk',
    sku: 'ADK-CDM-1003',
    price: 50,
    discountPercent: 8,
    weightGrams: 36,
    stock: 112,
    soldCount: 680,
    ratingAverage: 4.8,
    reviewCount: 274,
    isFeatured: true,
    isTrending: true,
    isBestSeller: true,
    isSpecialOffer: false,
    collectionGroup: 'Classic Dairy Milk',
    description:
      'Velvety Cadbury Dairy Milk chocolate blended with freshly roasted crunchy almond bits in every bite.',
    highlights: [
      'Net Weight: 36g bar with crunchy roasted almonds',
      'Rich milk chocolate coated toasted almond chunks',
      'Crafted with Cocoa Life sustainably sourced cocoa',
      'Vegetarian friendly'
    ],
    specifications: {
      Collection: 'Classic Dairy Milk',
      Weight: '36g',
      Flavour: 'Roast Almond',
      Dietary: 'Vegetarian',
      CountryOfOrigin: 'India'
    },
    ingredients:
      'Sugar, Milk Solids, Roasted Almonds, Cocoa Butter, Cocoa Solids, Emulsifiers (INS 442, INS 476), Natural, Nature Identical and Artificial Flavouring Substances.',
    allergens: 'Contains Milk & Almonds. May contain Wheat, Soy & other Tree Nuts.',
    tags: ['cadbury', 'dairy-milk', 'classic', 'roast-almond', 'chocolates'],
    images: [
      { url: '/images/cadbury/cadbury-dairy-milk-roast-almond.svg', alt: 'Cadbury Dairy Milk Roast Almond 36g Pack' }
    ]
  },
  {
    title: 'Cadbury Dairy Milk Crackle Chocolate Bar (36g)',
    slug: 'cadbury-dairy-milk-crackle',
    brand: 'Cadbury',
    categorySlug: 'chocolates',
    subcategory: 'dairy-milk',
    subcategoryName: 'Dairy Milk',
    sku: 'ADK-CDM-1004',
    price: 50,
    discountPercent: 8,
    weightGrams: 36,
    stock: 105,
    soldCount: 575,
    ratingAverage: 4.7,
    reviewCount: 230,
    isFeatured: false,
    isTrending: true,
    isBestSeller: false,
    isSpecialOffer: false,
    collectionGroup: 'Classic Dairy Milk',
    description:
      'Smooth Cadbury Dairy Milk milk chocolate packed with crispy caramelised rice crispies for a lively snap and crackle texture.',
    highlights: [
      'Net Weight: 36g crunchy crackle bar',
      'Infused with airy golden rice crispies',
      'Signature creamy Cadbury Dairy Milk taste',
      'Vegetarian friendly'
    ],
    specifications: {
      Collection: 'Classic Dairy Milk',
      Weight: '36g',
      Flavour: 'Rice Crispies Crackle',
      Dietary: 'Vegetarian',
      CountryOfOrigin: 'India'
    },
    ingredients:
      'Sugar, Milk Solids, Cocoa Butter, Cocoa Solids, Crispies (Rice Flour, Sugar, Malt Extract, Salt), Emulsifiers (INS 442, INS 476), Flavouring Substances.',
    allergens: 'Contains Milk & Barley Malt. May contain Tree Nuts, Wheat & Soy.',
    tags: ['cadbury', 'dairy-milk', 'classic', 'crackle', 'chocolates'],
    images: [
      { url: '/images/cadbury/cadbury-dairy-milk-crackle.svg', alt: 'Cadbury Dairy Milk Crackle 36g Pack' }
    ]
  },
  {
    title: 'Cadbury Dairy Milk Home Treats Mini Bars Pouch (119g)',
    slug: 'cadbury-dairy-milk-home-treats',
    brand: 'Cadbury',
    categorySlug: 'chocolates',
    subcategory: 'dairy-milk',
    subcategoryName: 'Dairy Milk',
    sku: 'ADK-CDM-1005',
    price: 119,
    discountPercent: 10,
    weightGrams: 119,
    stock: 68,
    soldCount: 440,
    ratingAverage: 4.8,
    reviewCount: 162,
    isFeatured: true,
    isTrending: false,
    isBestSeller: false,
    isSpecialOffer: true,
    collectionGroup: 'Classic Dairy Milk',
    description:
      'Resealable Home Treats sharing bag packed with individually wrapped Cadbury Dairy Milk mini bars — perfect for family celebrations and guests.',
    highlights: [
      'Net Weight: 119g party pack (~17 individually wrapped mini bars)',
      'Portion-controlled classic Dairy Milk bites',
      'Ideal for festive gifting, parties & home pantry treats',
      'Vegetarian friendly'
    ],
    specifications: {
      Collection: 'Classic Dairy Milk',
      Weight: '119g',
      PackFormat: 'Multi-Pack Sharing Pouch (~17 Minis)',
      Dietary: 'Vegetarian',
      CountryOfOrigin: 'India'
    },
    ingredients: CLASSIC_INGREDIENTS,
    allergens: CLASSIC_ALLERGENS,
    tags: ['cadbury', 'dairy-milk', 'home-treats', 'sharing', 'gifting', 'chocolates'],
    images: [
      { url: '/images/cadbury/cadbury-dairy-milk-home-treats.svg', alt: 'Cadbury Dairy Milk Home Treats 119g Pouch' }
    ]
  },

  // Dairy Milk Silk Collection (6-12)
  {
    title: 'Cadbury Dairy Milk Silk Original Chocolate Bar (150g)',
    slug: 'cadbury-dairy-milk-silk-original',
    brand: 'Cadbury',
    categorySlug: 'chocolates',
    subcategory: 'dairy-milk',
    subcategoryName: 'Dairy Milk',
    sku: 'ADK-CDM-1006',
    price: 225,
    discountPercent: 12,
    weightGrams: 150,
    stock: 88,
    soldCount: 790,
    ratingAverage: 4.9,
    reviewCount: 385,
    isFeatured: true,
    isTrending: true,
    isBestSeller: true,
    isSpecialOffer: true,
    collectionGroup: 'Dairy Milk Silk Collection',
    description:
      'Richer, creamier, and crafted for ultra-smooth indulgence — Cadbury Dairy Milk Silk Original melts effortlessly on the palate.',
    highlights: [
      'Net Weight: 150g full-size Silk block',
      '25%* milk solids for signature Silk smoothness',
      'Thick moulded chunks designed for indulgence',
      'Vegetarian friendly'
    ],
    specifications: {
      Collection: 'Dairy Milk Silk',
      Weight: '150g',
      Type: 'Indulgent Silk Chocolate',
      Dietary: 'Vegetarian',
      CountryOfOrigin: 'India'
    },
    ingredients: SILK_INGREDIENTS,
    allergens: 'Contains Milk. May contain Tree Nuts, Wheat and Soy (refer to wrapper for exact batch details).',
    tags: ['cadbury', 'dairy-milk', 'silk', 'original', 'chocolates'],
    images: [
      { url: '/images/cadbury/cadbury-dairy-milk-silk-original.svg', alt: 'Cadbury Dairy Milk Silk Original 150g Pack' }
    ]
  },
  {
    title: 'Cadbury Dairy Milk Silk Oreo Chocolate Bar (130g)',
    slug: 'cadbury-dairy-milk-silk-oreo',
    brand: 'Cadbury',
    categorySlug: 'chocolates',
    subcategory: 'dairy-milk',
    subcategoryName: 'Dairy Milk',
    sku: 'ADK-CDM-1007',
    price: 215,
    discountPercent: 12,
    weightGrams: 130,
    stock: 74,
    soldCount: 730,
    ratingAverage: 4.9,
    reviewCount: 350,
    isFeatured: true,
    isTrending: true,
    isBestSeller: true,
    isSpecialOffer: true,
    collectionGroup: 'Dairy Milk Silk Collection',
    description:
      'Velvety Dairy Milk Silk enveloping a creamy vanilla creme centre packed with crunchy crushed Oreo chocolate cookie bits.',
    highlights: [
      'Net Weight: 130g Silk Oreo filled bar',
      'Smooth vanilla creme + authentic Oreo cookie crunch',
      'Creamy Cadbury Dairy Milk Silk outer shell',
      'Vegetarian friendly'
    ],
    specifications: {
      Collection: 'Dairy Milk Silk',
      Weight: '130g',
      Flavour: 'Silk Milk Chocolate with Oreo Cookies & Vanilla Creme',
      Dietary: 'Vegetarian',
      CountryOfOrigin: 'India'
    },
    ingredients:
      'Sugar, Milk Solids, Cocoa Butter, Oreo Cookie Bits (Refined Wheat Flour, Sugar, Palmolein, Cocoa Solids, Leavening Agents), Fractionated Fat, Cocoa Solids, Emulsifiers (INS 442, INS 476, INS 322), Flavouring Substances.',
    allergens: 'Contains Milk, Wheat and Soy. May contain Tree Nuts.',
    tags: ['cadbury', 'dairy-milk', 'silk', 'oreo', 'chocolates'],
    images: [
      { url: '/images/cadbury/cadbury-dairy-milk-silk-oreo.svg', alt: 'Cadbury Dairy Milk Silk Oreo 130g Pack' }
    ]
  },
  {
    title: 'Cadbury Dairy Milk Silk Fruit & Nut Chocolate Bar (137g)',
    slug: 'cadbury-dairy-milk-silk-fruit-and-nut',
    brand: 'Cadbury',
    categorySlug: 'chocolates',
    subcategory: 'dairy-milk',
    subcategoryName: 'Dairy Milk',
    sku: 'ADK-CDM-1008',
    price: 215,
    discountPercent: 12,
    weightGrams: 137,
    stock: 64,
    soldCount: 510,
    ratingAverage: 4.8,
    reviewCount: 215,
    isFeatured: false,
    isTrending: false,
    isBestSeller: false,
    isSpecialOffer: false,
    collectionGroup: 'Dairy Milk Silk Collection',
    description:
      'Extra-creamy Dairy Milk Silk loaded generously with golden raisins and crunchy nuts for indulgent fruit-and-nut enjoyment.',
    highlights: [
      'Net Weight: 137g Silk Fruit & Nut bar',
      'Soft raisins paired with toasted nutty crunch',
      'Lush melt-in-mouth Silk cocoa base',
      'Vegetarian friendly'
    ],
    specifications: {
      Collection: 'Dairy Milk Silk',
      Weight: '137g',
      Flavour: 'Fruit & Nut',
      Dietary: 'Vegetarian',
      CountryOfOrigin: 'India'
    },
    ingredients:
      'Sugar, Milk Solids, Raisins, Cocoa Butter, Cashews/Almonds, Cocoa Solids, Emulsifiers (INS 442, INS 476), Flavouring Substances (check wrapper for exact nut percentage).',
    allergens: 'Contains Milk, Tree Nuts & Sulphites. May contain Wheat and Soy.',
    tags: ['cadbury', 'dairy-milk', 'silk', 'fruit-and-nut', 'chocolates'],
    images: [
      { url: '/images/cadbury/cadbury-dairy-milk-silk-fruit-and-nut.svg', alt: 'Cadbury Dairy Milk Silk Fruit & Nut 137g Pack' }
    ]
  },
  {
    title: 'Cadbury Dairy Milk Silk Roast Almond Chocolate Bar (143g)',
    slug: 'cadbury-dairy-milk-silk-roast-almond',
    brand: 'Cadbury',
    categorySlug: 'chocolates',
    subcategory: 'dairy-milk',
    subcategoryName: 'Dairy Milk',
    sku: 'ADK-CDM-1009',
    price: 215,
    discountPercent: 12,
    weightGrams: 143,
    stock: 70,
    soldCount: 605,
    ratingAverage: 4.8,
    reviewCount: 240,
    isFeatured: true,
    isTrending: false,
    isBestSeller: true,
    isSpecialOffer: false,
    collectionGroup: 'Dairy Milk Silk Collection',
    description:
      'Lush, silky milk chocolate crafted with crisp roasted almonds for an irresistible crunch against Silk smoothness.',
    highlights: [
      'Net Weight: 143g Silk Roast Almond block',
      'Whole & cracked roasted California almonds',
      'Signature soft-melting Silk milk chocolate',
      'Vegetarian friendly'
    ],
    specifications: {
      Collection: 'Dairy Milk Silk',
      Weight: '143g',
      Flavour: 'Roast Almond',
      Dietary: 'Vegetarian',
      CountryOfOrigin: 'India'
    },
    ingredients:
      'Sugar, Milk Solids, Roasted Almonds, Cocoa Butter, Cocoa Solids, Emulsifiers (INS 442, INS 476), Added Flavouring Substances.',
    allergens: 'Contains Milk and Almonds. May contain Wheat, Soy & other Tree Nuts.',
    tags: ['cadbury', 'dairy-milk', 'silk', 'roast-almond', 'chocolates'],
    images: [
      { url: '/images/cadbury/cadbury-dairy-milk-silk-roast-almond.svg', alt: 'Cadbury Dairy Milk Silk Roast Almond 143g Pack' }
    ]
  },
  {
    title: 'Cadbury Dairy Milk Silk Mousse Chocolate Bar (116g)',
    slug: 'cadbury-dairy-milk-silk-mousse',
    brand: 'Cadbury',
    categorySlug: 'chocolates',
    subcategory: 'dairy-milk',
    subcategoryName: 'Dairy Milk',
    sku: 'ADK-CDM-1010',
    price: 215,
    discountPercent: 12,
    weightGrams: 116,
    stock: 58,
    soldCount: 495,
    ratingAverage: 4.8,
    reviewCount: 198,
    isFeatured: true,
    isTrending: true,
    isBestSeller: false,
    isSpecialOffer: true,
    collectionGroup: 'Dairy Milk Silk Collection',
    description:
      'Whipped cocoa chocolate mousse tucked inside a thick shell of creamy Cadbury Dairy Milk Silk chocolate.',
    highlights: [
      'Net Weight: 116g Silk Mousse centre-filled bar',
      'Light whipped chocolate mousse filling',
      'Double-chocolate Silk shell & creamy core',
      'Vegetarian friendly'
    ],
    specifications: {
      Collection: 'Dairy Milk Silk',
      Weight: '116g',
      Flavour: 'Whipped Chocolate Mousse',
      Dietary: 'Vegetarian',
      CountryOfOrigin: 'India'
    },
    ingredients:
      'Sugar, Milk Solids, Cocoa Butter, Fractionated Vegetable Fat, Cocoa Solids, Emulsifiers (INS 442, INS 476), Natural, Nature Identical and Artificial Flavouring Substances.',
    allergens: 'Contains Milk and Soy. May contain Wheat & Tree Nuts.',
    tags: ['cadbury', 'dairy-milk', 'silk', 'mousse', 'chocolates'],
    images: [
      { url: '/images/cadbury/cadbury-dairy-milk-silk-mousse.svg', alt: 'Cadbury Dairy Milk Silk Mousse 116g Pack' }
    ]
  },
  {
    title: 'Cadbury Dairy Milk Silk Bubbly Chocolate Bar (112g)',
    slug: 'cadbury-dairy-milk-silk-bubbly',
    brand: 'Cadbury',
    categorySlug: 'chocolates',
    subcategory: 'dairy-milk',
    subcategoryName: 'Dairy Milk',
    sku: 'ADK-CDM-1011',
    price: 215,
    discountPercent: 12,
    weightGrams: 112,
    stock: 82,
    soldCount: 645,
    ratingAverage: 4.9,
    reviewCount: 292,
    isFeatured: true,
    isTrending: true,
    isBestSeller: true,
    isSpecialOffer: true,
    collectionGroup: 'Dairy Milk Silk Collection',
    description:
      'Signature aerated Silk chocolate sculpted with airy pockets inside and smooth bubble moulds outside for a lighter melt.',
    highlights: [
      'Net Weight: 112g Silk Bubbly bar',
      'Aerated bubble texture that dissolves faster on the tongue',
      '25%* milk solids Silk milk chocolate formulation',
      'Vegetarian friendly'
    ],
    specifications: {
      Collection: 'Dairy Milk Silk',
      Weight: '112g',
      Flavour: 'Aerated Milk Chocolate (Bubbly)',
      Dietary: 'Vegetarian',
      CountryOfOrigin: 'India'
    },
    ingredients: SILK_INGREDIENTS,
    allergens: 'Contains Milk. May contain Wheat and Soy.',
    tags: ['cadbury', 'dairy-milk', 'silk', 'bubbly', 'aerated', 'chocolates'],
    images: [
      { url: '/images/cadbury/cadbury-dairy-milk-silk-bubbly.svg', alt: 'Cadbury Dairy Milk Silk Bubbly 112g Pack' }
    ]
  },
  {
    title: 'Cadbury Dairy Milk Silk Hazelnut Chocolate Bar (143g)',
    slug: 'cadbury-dairy-milk-silk-hazelnut',
    brand: 'Cadbury',
    categorySlug: 'chocolates',
    subcategory: 'dairy-milk',
    subcategoryName: 'Dairy Milk',
    sku: 'ADK-CDM-1012',
    price: 225,
    discountPercent: 12,
    weightGrams: 143,
    stock: 54,
    soldCount: 470,
    ratingAverage: 4.8,
    reviewCount: 186,
    isFeatured: false,
    isTrending: false,
    isBestSeller: false,
    isSpecialOffer: false,
    collectionGroup: 'Dairy Milk Silk Collection',
    description:
      'Creamy Dairy Milk Silk elevated with whole and roasted hazelnut pieces for rich European-style nutty sweetness.',
    highlights: [
      'Net Weight: 143g Silk Hazelnut bar',
      'Whole & chopped roasted hazelnuts',
      'Luxurious Silk melt-in-mouth finish',
      'Vegetarian friendly'
    ],
    specifications: {
      Collection: 'Dairy Milk Silk',
      Weight: '143g',
      Flavour: 'Roasted Hazelnut',
      Dietary: 'Vegetarian',
      CountryOfOrigin: 'India'
    },
    ingredients:
      'Sugar, Milk Solids, Roasted Hazelnuts, Cocoa Butter, Cocoa Solids, Emulsifiers (INS 442, INS 476), Natural, Nature Identical and Artificial Flavouring Substances.',
    allergens: 'Contains Milk and Hazelnuts. May contain Wheat, Soy & other Tree Nuts.',
    tags: ['cadbury', 'dairy-milk', 'silk', 'hazelnut', 'chocolates'],
    images: [
      { url: '/images/cadbury/cadbury-dairy-milk-silk-hazelnut.svg', alt: 'Cadbury Dairy Milk Silk Hazelnut 143g Pack' }
    ]
  },

  // Other Dairy Milk Varieties (13-17)
  {
    title: 'Cadbury Dairy Milk Shots Chocolate Balls Pouch (18g)',
    slug: 'cadbury-dairy-milk-shots',
    brand: 'Cadbury',
    categorySlug: 'chocolates',
    subcategory: 'dairy-milk',
    subcategoryName: 'Dairy Milk',
    sku: 'ADK-CDM-1013',
    price: 10,
    discountPercent: 0,
    weightGrams: 18,
    stock: 220,
    soldCount: 940,
    ratingAverage: 4.6,
    reviewCount: 310,
    isFeatured: false,
    isTrending: true,
    isBestSeller: true,
    isSpecialOffer: false,
    collectionGroup: 'Other Dairy Milk Varieties',
    description:
      'Crunchy sugar-shelled Dairy Milk chocolate laddoo bites in a convenient pocket-sized pack — easy to munch anywhere without melting.',
    highlights: [
      'Net Weight: 18g pocket carton/pouch',
      'Crisp colourful shell around rich Dairy Milk chocolate drops',
      'Mess-free snacking on the go',
      'Vegetarian friendly'
    ],
    specifications: {
      Collection: 'Other Dairy Milk Varieties',
      Weight: '18g',
      Format: 'Sugar-Coated Chocolate Drops',
      Dietary: 'Vegetarian',
      CountryOfOrigin: 'India'
    },
    ingredients:
      'Sugar, Hydrogenated Vegetable Fat, Milk Solids, Cocoa Solids, Emulsifiers (442, 476), Stabiliser (414), Maltodextrin, Glazing Agent (903), Colours (102, 133, 122, 110), Added Caramel & Ethyl Vanillin Flavouring.',
    allergens: 'Contains Milk and Sulphites. May contain Wheat and Soy.',
    tags: ['cadbury', 'dairy-milk', 'shots', 'snacks', 'kids', 'chocolates'],
    images: [
      { url: '/images/cadbury/cadbury-dairy-milk-shots.svg', alt: 'Cadbury Dairy Milk Shots 18g Pack' }
    ]
  },
  {
    title: 'Cadbury Dairy Milk Lickables with Oreo Chunks & Spoon (20g)',
    slug: 'cadbury-dairy-milk-lickables',
    brand: 'Cadbury',
    categorySlug: 'chocolates',
    subcategory: 'dairy-milk',
    subcategoryName: 'Dairy Milk',
    sku: 'ADK-CDM-1014',
    price: 45,
    discountPercent: 7,
    weightGrams: 20,
    stock: 115,
    soldCount: 530,
    ratingAverage: 4.7,
    reviewCount: 205,
    isFeatured: false,
    isTrending: true,
    isBestSeller: false,
    isSpecialOffer: false,
    collectionGroup: 'Other Dairy Milk Varieties',
    description:
      'Spoonable creamy Dairy Milk chocolate mousse dessert cup swirled with Oreo biscuit chunks and crispy wheat puffs, complete with a surprise inside.',
    highlights: [
      'Net Weight: 20g spoonable dessert cup',
      'Includes Oreo cookie pieces & crispy wheat crispies',
      'Ready-to-eat treat with mini spoon',
      'Vegetarian friendly'
    ],
    specifications: {
      Collection: 'Other Dairy Milk Varieties',
      Weight: '20g',
      Format: 'Spoonable Chocolate Tub with Toy Surprise',
      Dietary: 'Vegetarian',
      CountryOfOrigin: 'India'
    },
    ingredients:
      'Sugar, Palm Superolein, Milk Solids (16%*), Biscuit (7%* — Refined Wheat Flour, Sugar, Palmolein, Cocoa Solids), Minerals, Wheat Crispies (2%*), Cocoa Solids, Cocoa Butter, Emulsifiers (442, 476), Caramel & Vanilla Flavouring.',
    allergens: 'Contains Milk, Wheat, and Soy. May contain Barley.',
    tags: ['cadbury', 'dairy-milk', 'lickables', 'oreo', 'kids', 'chocolates'],
    images: [
      { url: '/images/cadbury/cadbury-dairy-milk-lickables.svg', alt: 'Cadbury Dairy Milk Lickables 20g Cup' }
    ]
  },
  {
    title: 'Cadbury Dairy Milk Temptations Almond Treat Chocolate Bar (72g)',
    slug: 'cadbury-dairy-milk-temptations',
    brand: 'Cadbury',
    categorySlug: 'chocolates',
    subcategory: 'dairy-milk',
    subcategoryName: 'Dairy Milk',
    sku: 'ADK-CDM-1015',
    price: 115,
    discountPercent: 10,
    weightGrams: 72,
    stock: 78,
    soldCount: 460,
    ratingAverage: 4.8,
    reviewCount: 184,
    isFeatured: true,
    isTrending: false,
    isBestSeller: false,
    isSpecialOffer: false,
    collectionGroup: 'Other Dairy Milk Varieties',
    description:
      'Premium faceted chocolate bar wrapped in luxurious gold-purple Temptations foil, crafted with 17%* roasted almonds in silky Cadbury chocolate.',
    highlights: [
      'Net Weight: 72g premium gifting bar',
      'Packed with 17%* whole roasted almonds',
      'Signature international-style Temptations box & foil',
      'Vegetarian friendly'
    ],
    specifications: {
      Collection: 'Other Dairy Milk Varieties',
      Weight: '72g',
      Flavour: 'Almond Treat',
      Dietary: 'Vegetarian',
      CountryOfOrigin: 'India'
    },
    ingredients:
      'Sugar, Almonds (17%*), Cocoa Butter, Milk Solids, Cocoa Solids, Fractionated Fat, Emulsifiers (442, 476), Natural, Nature Identical and Artificial (Vanilla) Flavouring Substances.',
    allergens: 'Contains Milk, Almonds, and Soy. May contain other Tree Nuts.',
    tags: ['cadbury', 'dairy-milk', 'temptations', 'almond', 'gifting', 'chocolates'],
    images: [
      { url: '/images/cadbury/cadbury-dairy-milk-temptations.svg', alt: 'Cadbury Dairy Milk Temptations 72g Bar' }
    ]
  },
  {
    title: 'Cadbury Dairy Milk Bubbly Aerated Chocolate Bar (46g)',
    slug: 'cadbury-dairy-milk-bubbly',
    brand: 'Cadbury',
    categorySlug: 'chocolates',
    subcategory: 'dairy-milk',
    subcategoryName: 'Dairy Milk',
    sku: 'ADK-CDM-1016',
    price: 100,
    discountPercent: 10,
    weightGrams: 46,
    stock: 92,
    soldCount: 485,
    ratingAverage: 4.7,
    reviewCount: 175,
    isFeatured: false,
    isTrending: true,
    isBestSeller: false,
    isSpecialOffer: true,
    collectionGroup: 'Other Dairy Milk Varieties',
    description:
      'Lighter everyday aerated Dairy Milk chocolate bar filled with tiny air bubbles inside creamy sculpted chocolate pods.',
    highlights: [
      'Net Weight: 46g handy aerated bar',
      'Featherlight melt-in-mouth bubbly mouthfeel',
      'Ideal single-serve indulgent snack',
      'Vegetarian friendly'
    ],
    specifications: {
      Collection: 'Other Dairy Milk Varieties',
      Weight: '46g',
      Flavour: 'Aerated Milk Chocolate',
      Dietary: 'Vegetarian',
      CountryOfOrigin: 'India'
    },
    ingredients: SILK_INGREDIENTS,
    allergens: 'Contains Milk. May contain Wheat and Soy.',
    tags: ['cadbury', 'dairy-milk', 'bubbly', 'aerated', 'chocolates'],
    images: [
      { url: '/images/cadbury/cadbury-dairy-milk-bubbly.svg', alt: 'Cadbury Dairy Milk Bubbly 46g Pack' }
    ]
  },
  {
    title: 'Cadbury Dairy Milk Minis Treats Sharing Pouch (140g)',
    slug: 'cadbury-dairy-milk-minis',
    brand: 'Cadbury',
    categorySlug: 'chocolates',
    subcategory: 'dairy-milk',
    subcategoryName: 'Dairy Milk',
    sku: 'ADK-CDM-1017',
    price: 178,
    discountPercent: 12,
    weightGrams: 140,
    stock: 62,
    soldCount: 390,
    ratingAverage: 4.8,
    reviewCount: 146,
    isFeatured: false,
    isTrending: false,
    isBestSeller: false,
    isSpecialOffer: true,
    collectionGroup: 'Other Dairy Milk Varieties',
    description:
      'Family-sized 140g Cadbury Dairy Milk Minis sharing pack filled with bite-sized milk chocolate squares for festivals, birthdays, and desk snacking.',
    highlights: [
      'Net Weight: 140g family sharing pouch',
      'Hygienically sealed mini chocolate pieces',
      'Classic Cadbury Dairy Milk recipe',
      'Vegetarian friendly'
    ],
    specifications: {
      Collection: 'Other Dairy Milk Varieties',
      Weight: '140g',
      PackFormat: 'Mini Chocolate Treats Pouch',
      Dietary: 'Vegetarian',
      CountryOfOrigin: 'India'
    },
    ingredients: CLASSIC_INGREDIENTS,
    allergens: CLASSIC_ALLERGENS,
    tags: ['cadbury', 'dairy-milk', 'minis', 'sharing', 'gifting', 'chocolates'],
    images: [
      { url: '/images/cadbury/cadbury-dairy-milk-minis.svg', alt: 'Cadbury Dairy Milk Minis 140g Pouch' }
    ]
  }
];
