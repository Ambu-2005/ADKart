const slugify = (s) =>
  s
    .toLowerCase()
    .trim()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const makeSubs = (names, defaultImg) =>
  names.map((name, idx) => ({
    name,
    slug: slugify(name),
    description: `Explore ${name} on ADKart`,
    image: defaultImg,
    displayOrder: idx + 1,
    isActive: true
  }));

export const CATEGORIES_30 = [
  {
    name: 'Electronics',
    slug: 'electronics',
    description: 'Smartphones, audio gear, smart TVs, cameras, tablets, and wearables.',
    image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1400&q=80',
    icon: 'Smartphone',
    isFeatured: true,
    isTrending: true,
    displayOrder: 1,
    subcategories: makeSubs(
      ['Smartphones', 'Smart TVs', 'Headphones', 'Cameras', 'Tablets', 'Speakers', 'Smartwatches'],
      'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Fashion',
    slug: 'fashion',
    description: 'Men’s, women’s & kids’ clothing, ethnic wear, footwear, and bags.',
    image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=80',
    icon: 'Shirt',
    isFeatured: true,
    isTrending: true,
    displayOrder: 2,
    subcategories: makeSubs(
      ["Men's Clothing", "Women's Clothing", "Kids' Clothing", 'Ethnic Wear', 'Western Wear', 'Footwear', 'Bags'],
      'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Home and Kitchen',
    slug: 'home-and-kitchen',
    description: 'Cookware, kitchen tools, home decor, bedsheets, storage & cleaning supplies.',
    image: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=1400&q=80',
    icon: 'Home',
    isFeatured: true,
    isTrending: true,
    displayOrder: 3,
    subcategories: makeSubs(
      ['Cookware', 'Kitchen Tools', 'Home Decor', 'Bedsheets', 'Storage', 'Cleaning Supplies'],
      'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Grocery',
    slug: 'grocery',
    description: 'Daily pantry staples, dry fruits, coffee & tea, cooking oils, and snacks.',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1400&q=80',
    icon: 'ShoppingBasket',
    isFeatured: true,
    isTrending: false,
    displayOrder: 4,
    subcategories: makeSubs(
      ['Dry Fruits & Nuts', 'Coffee & Tea', 'Cooking Oils', 'Honey & Spreads', 'Organic Grains', 'Snacks & Beverages'],
      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Beauty',
    slug: 'beauty',
    description: 'Skincare, haircare, sun care, grooming essentials, and styling tools.',
    image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1400&q=80',
    icon: 'Sparkles',
    isFeatured: true,
    isTrending: true,
    displayOrder: 5,
    subcategories: makeSubs(
      ['Skincare', 'Haircare', 'Sun Care', 'Styling Tools', 'Makeup', 'Grooming'],
      'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Books',
    slug: 'books',
    description: 'Bestselling fiction, engineering, business, cookbooks, and academic reads.',
    image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1400&q=80',
    icon: 'BookOpen',
    isFeatured: false,
    isTrending: false,
    displayOrder: 6,
    subcategories: makeSubs(
      ['Fiction', 'Technology & Engineering', 'Business & Systems', 'Cookbooks', 'Self-Development', 'Academic'],
      'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Sports',
    slug: 'sports',
    description: 'Yoga gear, strength equipment, racquet sports, hydration & outdoor fitness.',
    image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1400&q=80',
    icon: 'Dumbbell',
    isFeatured: false,
    isTrending: true,
    displayOrder: 7,
    subcategories: makeSubs(
      ['Yoga & Pilates', 'Strength & Dumbbells', 'Badminton & Racquets', 'Hydration & Flasks', 'Running Gear', 'Outdoor Fitness'],
      'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Toys',
    slug: 'toys',
    description: 'Building sets, STEM kits, plush toys, board games, and kids favorites.',
    image: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?auto=format&fit=crop&w=1400&q=80',
    icon: 'ToyBrick',
    isFeatured: false,
    isTrending: false,
    displayOrder: 8,
    subcategories: makeSubs(
      ['Building Sets', 'STEM & Robotics', 'Plush Toys', 'Board Games & Chess', 'Outdoor Play'],
      'https://images.unsplash.com/photo-1558060370-d644479cb6f7?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Accessories',
    slug: 'accessories',
    description: 'Backpacks, sunglasses, wallets, cables, watches, and everyday carry.',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1400&q=80',
    icon: 'Watch',
    isFeatured: false,
    isTrending: true,
    displayOrder: 9,
    subcategories: makeSubs(
      ['Backpacks', 'Sunglasses', 'Charging Cables', 'Wallets', 'Watches', 'Phone Cases'],
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Computers and Accessories',
    slug: 'computers-and-accessories',
    description: 'Laptops, desktops, mechanical keyboards, mice, monitors, printers & PC parts.',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1400&q=80',
    icon: 'Laptop',
    isFeatured: true,
    isTrending: true,
    displayOrder: 10,
    subcategories: makeSubs(
      ['Laptops', 'Desktops', 'Keyboards', 'Mice', 'Monitors', 'Printers', 'Computer Components'],
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Home Appliances',
    slug: 'home-appliances',
    description: 'Energy-efficient refrigerators, washing machines, ACs, microwaves & vacuums.',
    image: 'https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1400&q=80',
    icon: 'Refrigerator',
    isFeatured: true,
    isTrending: false,
    displayOrder: 11,
    subcategories: makeSubs(
      ['Refrigerators', 'Washing Machines', 'Air Conditioners', 'Microwave Ovens', 'Air Purifiers', 'Vacuum Cleaners'],
      'https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Furniture',
    slug: 'furniture',
    description: 'Modern sofas, beds, study desks, ergonomic chairs, wardrobes & dining sets.',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=1400&q=80',
    icon: 'Armchair',
    isFeatured: true,
    isTrending: false,
    displayOrder: 12,
    subcategories: makeSubs(
      ['Sofas & Living Room', 'Beds & Mattresses', 'Study & Office Desks', 'Ergonomic Chairs', 'Wardrobes & Storage', 'Dining Tables'],
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Baby and Kids',
    slug: 'baby-and-kids',
    description: 'Diapers, strollers, baby feeding essentials, nursery gear & kids school bags.',
    image: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=1400&q=80',
    icon: 'Baby',
    isFeatured: false,
    isTrending: false,
    displayOrder: 13,
    subcategories: makeSubs(
      ['Baby Care & Diapers', 'Strollers & Carriers', 'Baby Feeding', 'Nursery Furniture', 'Kids School Gear'],
      'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Health and Wellness',
    slug: 'health-and-wellness',
    description: 'Vitamins, protein nutrition, BP/oximeter monitors, herbal care & recovery.',
    image: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1400&q=80',
    icon: 'HeartPulse',
    isFeatured: false,
    isTrending: true,
    displayOrder: 14,
    subcategories: makeSubs(
      ['Vitamins & Supplements', 'Health Monitors', 'Protein & Nutrition', 'Ayurvedic & Herbal', 'Massage & Recovery'],
      'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Pet Supplies',
    slug: 'pet-supplies',
    description: 'Nutritious dog & cat food, beds, leashes, grooming supplies & pet toys.',
    image: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=1400&q=80',
    icon: 'PawPrint',
    isFeatured: false,
    isTrending: false,
    displayOrder: 15,
    subcategories: makeSubs(
      ['Dog Food & Treats', 'Cat Food & Litter', 'Pet Beds & Crates', 'Collars & Leashes', 'Pet Grooming'],
      'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Automotive',
    slug: 'automotive',
    description: 'Car & bike accessories, dashcams, vehicle cleaning kits & maintenance tools.',
    image: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1400&q=80',
    icon: 'Car',
    isFeatured: false,
    isTrending: false,
    displayOrder: 16,
    subcategories: makeSubs(
      ['Car Accessories', 'Bike Accessories', 'Car Electronics', 'Vehicle Cleaning', 'Maintenance Accessories'],
      'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Travel and Luggage',
    slug: 'travel-and-luggage',
    description: 'Hardshell trolley suitcases, duffel bags, travel packs & packing organizers.',
    image: 'https://images.unsplash.com/photo-1565026057447-bc90a3dceb87?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1400&q=80',
    icon: 'Luggage',
    isFeatured: false,
    isTrending: true,
    displayOrder: 17,
    subcategories: makeSubs(
      ['Trolley Suitcases', 'Duffel Bags', 'Travel Backpacks', 'Travel Organizers', 'Neck Pillows & Comfort'],
      'https://images.unsplash.com/photo-1565026057447-bc90a3dceb87?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Jewellery',
    slug: 'jewellery',
    description: 'Fine sterling silver necklaces, earrings, bracelets, rings & jewellery boxes.',
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1400&q=80',
    icon: 'Gem',
    isFeatured: false,
    isTrending: false,
    displayOrder: 18,
    subcategories: makeSubs(
      ['Necklaces & Pendants', 'Earrings', 'Bracelets & Bangles', 'Rings', 'Jewellery Organizers'],
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Musical Instruments',
    slug: 'musical-instruments',
    description: 'Guitars, digital keyboards, percussion, studio microphones & audio interfaces.',
    image: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?auto=format&fit=crop&w=1400&q=80',
    icon: 'Music',
    isFeatured: false,
    isTrending: false,
    displayOrder: 19,
    subcategories: makeSubs(
      ['Acoustic & Electric Guitars', 'Keyboards & Pianos', 'Drums & Percussion', 'Microphones & Interfaces', 'Instrument Accessories'],
      'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Industrial and Scientific',
    slug: 'industrial-and-scientific',
    description: 'Precision multimeters, lab glassware, PPE safety gear & workshop supplies.',
    image: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=1400&q=80',
    icon: 'FlaskConical',
    isFeatured: false,
    isTrending: false,
    displayOrder: 20,
    subcategories: makeSubs(
      ['Lab Equipment', 'Safety Gear & PPE', 'Measuring Instruments', 'Power Supplies', 'Packaging Supplies'],
      'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Garden and Outdoor',
    slug: 'garden-and-outdoor',
    description: 'Planters, garden tools, solar outdoor lights, seeds & patio living.',
    image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=1400&q=80',
    icon: 'Flower2',
    isFeatured: false,
    isTrending: false,
    displayOrder: 21,
    subcategories: makeSubs(
      ['Pots & Planters', 'Garden Tools', 'Plants & Seeds', 'Outdoor Lighting', 'Watering & Irrigation'],
      'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Office Products',
    slug: 'office-products',
    description: 'Hardcover notebooks, fountain pens, desk organizers, shredders & stationery.',
    image: 'https://images.unsplash.com/photo-1497032628192-86f99bcd76bc?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1497215842964-222b430dc094?auto=format&fit=crop&w=1400&q=80',
    icon: 'Briefcase',
    isFeatured: false,
    isTrending: false,
    displayOrder: 22,
    subcategories: makeSubs(
      ['Notebooks & Planners', 'Pens & Writing', 'Desk Organizers', 'Shredders & Laminators', 'Presentation Boards'],
      'https://images.unsplash.com/photo-1497032628192-86f99bcd76bc?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Gaming',
    slug: 'gaming',
    description: 'Gaming consoles, RGB mechanical keyboards, pro gaming mice, headsets & chairs.',
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1400&q=80',
    icon: 'Gamepad2',
    isFeatured: true,
    isTrending: true,
    displayOrder: 23,
    subcategories: makeSubs(
      ['Gaming Consoles', 'Gaming Headsets', 'Mechanical Keyboards', 'Gaming Mice', 'Controllers & Joysticks', 'Gaming Chairs'],
      'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Home Improvement',
    slug: 'home-improvement',
    description: 'Cordless power drills, hand tool kits, LED fixtures, smart locks & hardware.',
    image: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1581783898377-1c85bf937427?auto=format&fit=crop&w=1400&q=80',
    icon: 'Wrench',
    isFeatured: false,
    isTrending: false,
    displayOrder: 24,
    subcategories: makeSubs(
      ['Power Tools', 'Hand Tools', 'Lighting & Electrical', 'Bathroom Fixtures', 'Door Locks & Security'],
      'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Art and Craft',
    slug: 'art-and-craft',
    description: 'Acrylic paints, stretched canvases, brush sets, calligraphy pens & DIY kits.',
    image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=1400&q=80',
    icon: 'Palette',
    isFeatured: false,
    isTrending: false,
    displayOrder: 25,
    subcategories: makeSubs(
      ['Acrylic & Oil Paints', 'Sketchbooks & Canvases', 'Brushes & Easels', 'Calligraphy & Markers', 'DIY Craft Kits'],
      'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Handicrafts',
    slug: 'handicrafts',
    description: 'Artisan Indian wooden crafts, brass decor, terracotta pottery & handloom weaves.',
    image: 'https://images.unsplash.com/photo-1590422749897-47036da0b0ff?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1400&q=80',
    icon: 'Compass',
    isFeatured: false,
    isTrending: true,
    displayOrder: 26,
    subcategories: makeSubs(
      ['Wooden Handicrafts', 'Brass & Metal Decor', 'Terracotta & Pottery', 'Handloom Textiles', 'Traditional Wall Art'],
      'https://images.unsplash.com/photo-1590422749897-47036da0b0ff?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Food and Gourmet',
    slug: 'food-and-gourmet',
    description: 'Single-origin dark chocolate, matcha & specialty teas, truffle oils & hampers.',
    image: 'https://images.unsplash.com/photo-1511381939415-e44015466834?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1481391319762-47dff72954d9?auto=format&fit=crop&w=1400&q=80',
    icon: 'UtensilsCrossed',
    isFeatured: false,
    isTrending: false,
    displayOrder: 27,
    subcategories: makeSubs(
      ['Artisanal Chocolates', 'Specialty Teas & Coffees', 'Exotic Spices & Condiments', 'Healthy Granola & Snacks', 'Gourmet Gift Hampers'],
      'https://images.unsplash.com/photo-1511381939415-e44015466834?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Smart Home',
    slug: 'smart-home',
    description: 'Voice speakers, Wi-Fi RGB bulbs, smart plugs, indoor cameras & smart locks.',
    image: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=1400&q=80',
    icon: 'Cpu',
    isFeatured: true,
    isTrending: true,
    displayOrder: 28,
    subcategories: makeSubs(
      ['Smart Speakers & Displays', 'Smart Bulbs & Lighting', 'Smart Plugs & Switches', 'Security Cameras', 'Smart Locks'],
      'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Educational Products',
    slug: 'educational-products',
    description: 'Science experiment kits, coding robotics, illuminated globes & learning aids.',
    image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1400&q=80',
    icon: 'GraduationCap',
    isFeatured: false,
    isTrending: false,
    displayOrder: 29,
    subcategories: makeSubs(
      ['Science Experiment Kits', 'Coding & Robotics Kits', 'Globes & Atlases', 'Flashcards & Abacus', 'Exam Prep Kits'],
      'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=600&q=80'
    )
  },
  {
    name: 'Musical and Entertainment Collectibles',
    slug: 'musical-and-entertainment-collectibles',
    description: 'Vinyl records, retro turntables, collector figures, framed posters & merch.',
    image: 'https://images.unsplash.com/photo-1539375665275-f9de415ef9ac?auto=format&fit=crop&w=800&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1461784121038-f088ca1e7714?auto=format&fit=crop&w=1400&q=80',
    icon: 'Disc3',
    isFeatured: false,
    isTrending: true,
    displayOrder: 30,
    subcategories: makeSubs(
      ['Vinyl Records', 'Retro Turntables', 'Action Figures', 'Movie & Band Posters', 'Limited Art Prints'],
      'https://images.unsplash.com/photo-1539375665275-f9de415ef9ac?auto=format&fit=crop&w=600&q=80'
    )
  }
];
