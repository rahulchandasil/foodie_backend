try {
  require("dotenv").config();
} catch {
  // Rely on injected env vars when dotenv is unavailable.
}

const mongoose = require("mongoose");
const Food = require("./src/models/food.model.js");

const products = [
  // Pizza
  {
    name: "Truffle Burrata Margherita",
    description:
      "Hand-stretched sourdough crust, San Marzano tomato passata, creamy burrata, fresh basil leaves, and a drizzle of black truffle oil.",
    price: 499,
    category: "Pizza",
    image:
      "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Smoked Pepperoni Artisan",
    description:
      "Wood-fired blistered crust topped with crisp smoked pepperoni, aged mozzarella, charred oregano, and chili-infused wildflower honey.",
    price: 549,
    category: "Pizza",
    image:
      "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=900&q=85",
  },

  // Burger
  {
    name: "Wagyu Smash Brioche Burger",
    description:
      "Double seared patty with caramelized shallots, melted aged cheddar, house truffle aioli, and crisp pickles on a toasted brioche bun.",
    price: 399,
    category: "Burger",
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Crispy Peri-Peri Crunch Burger",
    description:
      "Golden buttermilk-fried fillet glazed in smoky peri-peri butter, charred slaw, pickled jalapenos, and roasted garlic mayo.",
    price: 329,
    category: "Burger",
    image:
      "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=85",
  },

  // Biryani
  {
    name: "Royal Saffron Hyderabadi Biryani",
    description:
      "Slow-cooked aged basmati layered with caramelized onions, saffron milk, whole roasted spices, and fresh mint sealed in dum.",
    price: 429,
    category: "Biryani",
    image:
      "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Charred Paneer Dum Biryani",
    description:
      "Tandoor-seared cottage cheese cubes folded into fragrant ghee rice, toasted cashews, rose water, and roasted cardamom.",
    price: 369,
    category: "Biryani",
    image:
      "https://images.unsplash.com/photo-1642821373181-696a54913e93?auto=format&fit=crop&w=900&q=85",
  },

  // Chinese
  {
    name: "Szechuan Chili Garlic Noodles",
    description:
      "Wok-tossed hand-pulled noodles glazed in roasted garlic chili oil, crisp bell peppers, spring onions, and toasted sesame seeds.",
    price: 299,
    category: "Chinese",
    image:
      "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Steamed Crystal Dim Sum Platter",
    description:
      "Delicate translucent dumplings filled with seasoned mushrooms and water chestnuts, served with house black vinegar and chili crisp.",
    price: 349,
    category: "Chinese",
    image:
      "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=900&q=85",
  },

  // Drinks
  {
    name: "Salted Caramel Cold Brew",
    description:
      "18-hour slow-steeped Arabica cold brew crowned with velvety salted caramel cream foam and a dusting of dark cocoa.",
    price: 199,
    category: "Drinks",
    image:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Mango Saffron Sparkler",
    description:
      "Alphonso mango puree shaken with chilled sparkling water, fresh mint sprigs, lime zest, and delicate saffron threads.",
    price: 179,
    category: "Drinks",
    image:
      "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=85",
  },

  // Desserts
  {
    name: "Belgian Molten Lava Cake",
    description:
      "Warm 70% dark chocolate cake with a luscious flowing ganache center, finished with flaky sea salt and vanilla bean gelato.",
    price: 279,
    category: "Desserts",
    image:
      "https://images.unsplash.com/photo-1624353365286-3f8d62daad51?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Classic Espresso Tiramisu",
    description:
      "Savoiardi biscuits soaked in freshly pulled espresso, layered with whipped mascarpone mousse and Dutch-processed cocoa powder.",
    price: 259,
    category: "Desserts",
    image:
      "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=900&q=85",
  },
];

async function seed() {
  const url = process.env.MONGODB_URL;
  if (!url || url.includes("<db_password>")) {
    console.error("ERROR: Please set your real MongoDB password in foodie_backend/.env before running seed.");
    process.exit(1);
  }

  await mongoose.connect(url, { serverSelectionTimeoutMS: 10000 });
  console.log("Connected to MongoDB for seeding...");

  let inserted = 0;
  let skipped = 0;

  for (const item of products) {
    const exists = await Food.findOne({ name: item.name }).lean();
    if (exists) {
      skipped++;
      continue;
    }
    await Food.create(item);
    inserted++;
  }

  console.log(`Done! Added ${inserted} new dishes, skipped ${skipped} already existing.`);
  await mongoose.connection.close();
}

seed().catch(async (err) => {
  console.error("Seed failed:", err.message);
  try {
    await mongoose.connection.close();
  } catch {}
  process.exit(1);
});
