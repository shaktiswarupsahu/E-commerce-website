const bcrypt = require("bcryptjs");
const { User, Category, Product } = require("./models");

const CATEGORIES = [
  { name: "Fashion", description: "Apparel & accessories", image: "https://images.unsplash.com/photo-1612266686586-70af879c032d?w=800" },
  { name: "Beauty", description: "Skincare & cosmetics", image: "https://images.unsplash.com/photo-1779228900994-5b055597a0ec?w=800" },
  { name: "Electronics", description: "Gadgets & audio", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800" },
  { name: "Home & Living", description: "Comfort essentials", image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800" },
  { name: "Sports", description: "Fitness & outdoor", image: "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800" },
  { name: "Books", description: "Reads for everyone", image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800" },
  { name: "Footwear", description: "Sneakers & boots", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800" },
  { name: "Watches", description: "Timeless classics", image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800" },
  { name: "Bags", description: "Luggage & handbags", image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800" },
  { name: "Grocery", description: "Daily essentials", image: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800" },
];

const IMG = {
  Fashion: [
    "https://images.unsplash.com/photo-1612266686586-70af879c032d?w=800",
    "https://images.unsplash.com/photo-1735777192155-dec95124a585?w=800",
    "https://images.unsplash.com/photo-1677358678832-7e5aea3bc42b?w=800",
    "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=800",
    "https://images.unsplash.com/photo-1520975916090-3105956dac38?w=800",
  ],
  Beauty: [
    "https://images.unsplash.com/photo-1779228900994-5b055597a0ec?w=800",
    "https://images.unsplash.com/photo-1761845047498-56827f416735?w=800",
    "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?w=800",
    "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=800",
    "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800",
  ],
  Electronics: [
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800",
    "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800",
    "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=800",
    "https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=800",
    "https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=800",
  ],
  "Home & Living": [
    "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800",
    "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=800",
    "https://images.unsplash.com/photo-1567016432779-094069958ea5?w=800",
    "https://images.unsplash.com/photo-1616627052149-22c4f8a6316e?w=800",
    "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800",
  ],
  Sports: [
    "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800",
    "https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=800",
    "https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?w=800",
    "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800",
    "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800",
  ],
  Books: [
    "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800",
    "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800",
    "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=800",
    "https://images.unsplash.com/photo-1519682337058-a94d519337bc?w=800",
    "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=800",
  ],
  Footwear: [
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800",
    "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800",
    "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=800",
    "https://images.unsplash.com/photo-1519744792095-2f2205e87b6f?w=800",
    "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800",
  ],
  Watches: [
    "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800",
    "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=800",
    "https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=800",
    "https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=800",
    "https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?w=800",
  ],
  Bags: [
    "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800",
    "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800",
    "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800",
    "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800",
    "https://images.unsplash.com/photo-1594223274512-ad4803739b7c?w=800",
  ],
  Grocery: [
    "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800",
    "https://images.unsplash.com/photo-1506617420156-8e4536971650?w=800",
    "https://images.unsplash.com/photo-1519996529931-28324d5a630e?w=800",
    "https://images.unsplash.com/photo-1610348725531-843dff563e2c?w=800",
    "https://images.unsplash.com/photo-1533900298318-6b8da08a523e?w=800",
  ],
};

const BRANDS = ["Aurora", "Nova", "Rein", "Verta", "Kite", "Halcyon", "Onyx", "Ridge", "Palette", "Trove"];

const PRODUCT_TITLES = {
  Fashion: ["Oversized Wool Coat", "Linen Shirt", "Cropped Denim Jacket", "Silk Slip Dress", "Cashmere Sweater"],
  Beauty: ["Rosehip Face Oil", "Vitamin C Serum", "Hydrating Toner", "Matte Lip Balm", "Retinol Night Cream"],
  Electronics: ["Wireless Headphones", "Bluetooth Speaker", "Smart Watch Pro", "Noise Cancelling Earbuds", "4K Action Camera"],
  "Home & Living": ["Ceramic Vase", "Linen Bedding Set", "Aroma Diffuser", "Marble Coffee Table", "Woven Throw Blanket"],
  Sports: ["Yoga Mat Pro", "Trail Running Shoes", "Insulated Bottle", "Resistance Bands Set", "Compression Leggings"],
  Books: ["The Silent Compass", "Atlas of Small Places", "Making Space", "The Cartographer", "Field Notes on Wonder"],
  Footwear: ["Runner Sneakers", "Leather Boots", "Suede Loafers", "Court Trainers", "Chunky Platforms"],
  Watches: ["Chronograph Steel", "Minimal Leather Watch", "Diver Automatic", "Skeleton Dial", "Sport GMT"],
  Bags: ["Weekender Duffle", "Structured Tote", "Crossbody Sling", "Leather Backpack", "Belt Bag"],
  Grocery: ["Cold Brew Concentrate", "Single Origin Coffee", "Matcha Ceremonial", "Extra Virgin Olive Oil", "Wild Honey Jar"],
};

async function runSeed() {
  const userCount = await User.countDocuments();
  if (userCount > 0) {
    console.log("Seed skipped (data exists)");
    return;
  }
  console.log("Seeding database...");

  const cats = await Category.insertMany(CATEGORIES);
  const catByName = Object.fromEntries(cats.map((c) => [c.name, c]));

  const adminHash = await bcrypt.hash("Admin@123", 10);
  const userHash = await bcrypt.hash("User@123", 10);
  await User.create({
    name: "Admin",
    email: "admin@example.com",
    password: adminHash,
    role: "admin",
    phone: "+1-555-0100",
    address: "1 Market St, San Francisco, CA",
  });
  for (let i = 1; i <= 10; i++) {
    await User.create({
      name: `Demo User ${i}`,
      email: `user${i}@example.com`,
      password: userHash,
      role: "user",
      phone: `+1-555-020${i}`,
      address: `${i}00 Demo Lane, Springfield`,
    });
  }

  const products = [];
  cats.forEach((cat) => {
    const titles = PRODUCT_TITLES[cat.name] || ["Item"];
    const imgs = IMG[cat.name] || [];
    titles.forEach((t, idx) => {
      const price = Math.round(29 + Math.random() * 470);
      const discount = Math.random() > 0.5 ? Math.round(price * 0.8) : 0;
      products.push({
        title: t,
        description: `${t} — crafted with intention. Premium materials, tested for daily use. From the ${cat.name} collection by ${BRANDS[idx % BRANDS.length]}.`,
        price,
        discountPrice: discount,
        category: catByName[cat.name]._id,
        brand: BRANDS[idx % BRANDS.length],
        stock: Math.round(3 + Math.random() * 60),
        rating: Math.round((3.5 + Math.random() * 1.5) * 10) / 10,
        images: [imgs[idx % imgs.length], imgs[(idx + 1) % imgs.length]],
        isFeatured: idx < 2,
      });
    });
  });
  await Product.insertMany(products);
  console.log(`Seeded: ${cats.length} categories, ${products.length} products, 11 users`);
}

module.exports = { runSeed };
