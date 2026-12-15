require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const asyncHandler = require("express-async-handler");

const { User, Category, Product, Cart, Wishlist, Order, Contact } = require("./models");
const { signToken, requireAuth, requireAdmin } = require("./middleware");
const { runSeed } = require("./seed");

const PORT = process.env.PORT || 8002;
const MONGO_URL = process.env.MONGO_URL;
const DB_NAME = process.env.DB_NAME;

const app = express();
app.use(cors({ origin: "*", credentials: true }));
app.use(express.json({ limit: "15mb" }));

const api = express.Router();

api.get("/health", (_req, res) => res.json({ status: "ok" }));

/* ============ AUTH ============ */
api.post(
  "/auth/register",
  asyncHandler(async (req, res) => {
    const { name, email, password, phone, address } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: "Missing fields" });
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(400).json({ message: "Email already registered" });
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hash,
      phone,
      address,
    });
    const token = signToken(user);
    res.json({ token, user: sanitizeUser(user) });
  })
);

api.post(
  "/auth/login",
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || "").toLowerCase() });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ message: "Invalid credentials" });
    const token = signToken(user);
    res.json({ token, user: sanitizeUser(user) });
  })
);

api.get(
  "/auth/profile",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ user: sanitizeUser(req.user) });
  })
);

api.put(
  "/auth/profile",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { name, phone, address, profileImage, password } = req.body;
    const update = {};
    if (name !== undefined) update.name = name;
    if (phone !== undefined) update.phone = phone;
    if (address !== undefined) update.address = address;
    if (profileImage !== undefined) update.profileImage = profileImage;
    if (password) update.password = await bcrypt.hash(password, 10);
    const user = await User.findByIdAndUpdate(req.user._id, update, { new: true });
    res.json({ user: sanitizeUser(user) });
  })
);

function sanitizeUser(u) {
  return {
    id: u._id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    address: u.address,
    role: u.role,
    profileImage: u.profileImage,
    createdAt: u.createdAt,
  };
}

/* ============ CATEGORIES ============ */
api.get(
  "/categories",
  asyncHandler(async (_req, res) => {
    const cats = await Category.find().sort({ createdAt: -1 });
    res.json(cats);
  })
);

api.post(
  "/categories",
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const cat = await Category.create(req.body);
    res.json(cat);
  })
);

api.put(
  "/categories/:id",
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const cat = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(cat);
  })
);

api.delete(
  "/categories/:id",
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    await Category.findByIdAndDelete(req.params.id);
    res.json({ message: "deleted" });
  })
);

/* ============ PRODUCTS ============ */
api.get(
  "/products",
  asyncHandler(async (req, res) => {
    const {
      q,
      category,
      minPrice,
      maxPrice,
      minRating,
      brand,
      sort,
      page = 1,
      limit = 12,
      featured,
    } = req.query;
    const filter = {};
    if (q) filter.title = { $regex: q, $options: "i" };
    if (category) filter.category = category;
    if (brand) filter.brand = brand;
    if (featured === "true") filter.isFeatured = true;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (minRating) filter.rating = { $gte: Number(minRating) };

    let sortObj = { createdAt: -1 };
    if (sort === "price_asc") sortObj = { price: 1 };
    else if (sort === "price_desc") sortObj = { price: -1 };
    else if (sort === "rating") sortObj = { rating: -1 };
    else if (sort === "popular") sortObj = { rating: -1, createdAt: -1 };

    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      Product.find(filter).populate("category").sort(sortObj).skip(skip).limit(Number(limit)),
      Product.countDocuments(filter),
    ]);
    res.json({ items, total, page: Number(page), pages: Math.ceil(total / limit) });
  })
);

api.get(
  "/products/:id",
  asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id).populate("category");
    if (!product) return res.status(404).json({ message: "Not found" });
    res.json(product);
  })
);

api.post(
  "/products",
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const p = await Product.create(req.body);
    res.json(p);
  })
);

api.put(
  "/products/:id",
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const p = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(p);
  })
);

api.delete(
  "/products/:id",
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "deleted" });
  })
);

api.post(
  "/products/:id/reviews",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Not found" });
    product.reviews.push({
      user: req.user._id,
      userName: req.user.name,
      rating: Number(rating),
      comment,
    });
    const total = product.reviews.reduce((s, r) => s + r.rating, 0);
    product.rating = total / product.reviews.length;
    await product.save();
    res.json(product);
  })
);

/* ============ CART ============ */
api.get(
  "/cart",
  requireAuth,
  asyncHandler(async (req, res) => {
    let cart = await Cart.findOne({ user: req.user._id }).populate("items.product");
    if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });
    res.json(cart);
  })
);

api.post(
  "/cart",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { productId, quantity = 1 } = req.body;
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });
    const existing = cart.items.find((i) => i.product.toString() === productId);
    if (existing) existing.quantity += Number(quantity);
    else cart.items.push({ product: productId, quantity });
    cart.updatedAt = new Date();
    await cart.save();
    await cart.populate("items.product");
    res.json(cart);
  })
);

api.put(
  "/cart/:productId",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { quantity } = req.body;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: "No cart" });
    const item = cart.items.find((i) => i.product.toString() === req.params.productId);
    if (item) item.quantity = Number(quantity);
    if (item && item.quantity <= 0)
      cart.items = cart.items.filter((i) => i.product.toString() !== req.params.productId);
    await cart.save();
    await cart.populate("items.product");
    res.json(cart);
  })
);

api.delete(
  "/cart/:productId",
  requireAuth,
  asyncHandler(async (req, res) => {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.json({ items: [] });
    cart.items = cart.items.filter((i) => i.product.toString() !== req.params.productId);
    await cart.save();
    await cart.populate("items.product");
    res.json(cart);
  })
);

/* ============ WISHLIST ============ */
api.get(
  "/wishlist",
  requireAuth,
  asyncHandler(async (req, res) => {
    const items = await Wishlist.find({ user: req.user._id }).populate("product");
    res.json(items);
  })
);

api.post(
  "/wishlist",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { productId } = req.body;
    const exists = await Wishlist.findOne({ user: req.user._id, product: productId });
    if (exists) return res.json(exists);
    const item = await Wishlist.create({ user: req.user._id, product: productId });
    await item.populate("product");
    res.json(item);
  })
);

api.delete(
  "/wishlist/:productId",
  requireAuth,
  asyncHandler(async (req, res) => {
    await Wishlist.findOneAndDelete({ user: req.user._id, product: req.params.productId });
    res.json({ message: "removed" });
  })
);

/* ============ ORDERS ============ */
api.post(
  "/orders",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { shippingAddress, paymentMethod } = req.body;
    const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");
    if (!cart || cart.items.length === 0)
      return res.status(400).json({ message: "Cart empty" });
    const products = cart.items.map((i) => ({
      product: i.product._id,
      title: i.product.title,
      image: (i.product.images && i.product.images[0]) || "",
      price: i.product.discountPrice > 0 ? i.product.discountPrice : i.product.price,
      quantity: i.quantity,
    }));
    const totalAmount = products.reduce((s, p) => s + p.price * p.quantity, 0);
    const order = await Order.create({
      user: req.user._id,
      products,
      shippingAddress,
      paymentMethod: paymentMethod || "cod",
      totalAmount,
      orderStatus: "Pending",
      paymentStatus: paymentMethod === "cod" ? "Pending" : "Paid",
    });
    // decrement stock
    for (const it of cart.items) {
      await Product.findByIdAndUpdate(it.product._id, { $inc: { stock: -it.quantity } });
    }
    cart.items = [];
    await cart.save();
    res.json(order);
  })
);

api.get(
  "/orders",
  requireAuth,
  asyncHandler(async (req, res) => {
    if (req.user.role === "admin") {
      const orders = await Order.find().populate("user", "name email").sort({ createdAt: -1 });
      return res.json(orders);
    }
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  })
);

api.get(
  "/orders/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id).populate("user", "name email");
    if (!order) return res.status(404).json({ message: "Not found" });
    if (req.user.role !== "admin" && order.user._id.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Forbidden" });
    res.json(order);
  })
);

api.put(
  "/orders/:id",
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { orderStatus, paymentStatus } = req.body;
    const update = {};
    if (orderStatus) update.orderStatus = orderStatus;
    if (paymentStatus) update.paymentStatus = paymentStatus;
    const order = await Order.findByIdAndUpdate(req.params.id, update, { new: true });
    res.json(order);
  })
);

/* ============ CONTACT ============ */
api.post(
  "/contact",
  asyncHandler(async (req, res) => {
    const c = await Contact.create(req.body);
    res.json(c);
  })
);

api.get(
  "/contact",
  requireAuth,
  requireAdmin,
  asyncHandler(async (_req, res) => {
    const msgs = await Contact.find().sort({ createdAt: -1 });
    res.json(msgs);
  })
);

/* ============ ADMIN ============ */
api.get(
  "/admin/stats",
  requireAuth,
  requireAdmin,
  asyncHandler(async (_req, res) => {
    const [totalProducts, totalOrders, totalUsers, recentOrders, lowStock, orders] =
      await Promise.all([
        Product.countDocuments(),
        Order.countDocuments(),
        User.countDocuments(),
        Order.find().populate("user", "name email").sort({ createdAt: -1 }).limit(5),
        Product.find({ stock: { $lte: 5 } }).limit(10),
        Order.find({}, "totalAmount createdAt orderStatus"),
      ]);
    const revenue = orders.reduce((s, o) => s + (o.totalAmount || 0), 0);
    // group by day for last 7 days
    const byDay = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      byDay[key] = 0;
    }
    orders.forEach((o) => {
      const key = new Date(o.createdAt).toISOString().slice(0, 10);
      if (byDay[key] !== undefined) byDay[key] += o.totalAmount || 0;
    });
    const chart = Object.entries(byDay).map(([date, amount]) => ({ date, amount }));
    res.json({ totalProducts, totalOrders, totalUsers, revenue, recentOrders, lowStock, chart });
  })
);

api.get(
  "/admin/users",
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { q } = req.query;
    const filter = {};
    if (q) filter.$or = [{ name: { $regex: q, $options: "i" } }, { email: { $regex: q, $options: "i" } }];
    const users = await User.find(filter).select("-password").sort({ createdAt: -1 });
    res.json(users);
  })
);

api.put(
  "/admin/users/:id",
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { role } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select("-password");
    res.json(user);
  })
);

api.delete(
  "/admin/users/:id",
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "deleted" });
  })
);

app.use("/api", api);

// global error handler
app.use((err, _req, res, _next) => {
  console.error("Error:", err.message);
  res.status(500).json({ message: err.message || "Server error" });
});

async function start() {
  await mongoose.connect(MONGO_URL, { dbName: DB_NAME });
  console.log("MongoDB connected");
  try {
    await runSeed();
  } catch (e) {
    console.error("Seed error:", e.message);
  }
  app.listen(PORT, "127.0.0.1", () => console.log(`Express listening on ${PORT}`));
}

start().catch((e) => {
  console.error("Fatal:", e);
  process.exit(1);
});
