const mongoose = require("mongoose");
const { Schema } = mongoose;

const UserSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  phone: String,
  address: String,
  role: { type: String, enum: ["user", "admin"], default: "user" },
  profileImage: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now },
});

const CategorySchema = new Schema({
  name: { type: String, required: true, unique: true },
  description: String,
  image: String,
  createdAt: { type: Date, default: Date.now },
});

const ReviewSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User" },
  userName: String,
  rating: { type: Number, min: 1, max: 5, required: true },
  comment: String,
  createdAt: { type: Date, default: Date.now },
});

const ProductSchema = new Schema({
  title: { type: String, required: true },
  description: String,
  price: { type: Number, required: true },
  discountPrice: { type: Number, default: 0 },
  category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
  brand: String,
  stock: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  images: [String],
  isFeatured: { type: Boolean, default: false },
  reviews: [ReviewSchema],
  createdAt: { type: Date, default: Date.now },
});

const CartItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    quantity: { type: Number, default: 1 },
  },
  { _id: false }
);

const CartSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", unique: true, required: true },
  items: [CartItemSchema],
  updatedAt: { type: Date, default: Date.now },
});

const WishlistSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
  createdAt: { type: Date, default: Date.now },
});

const OrderItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product" },
    title: String,
    image: String,
    price: Number,
    quantity: Number,
  },
  { _id: false }
);

const OrderSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  products: [OrderItemSchema],
  shippingAddress: {
    fullName: String,
    address: String,
    city: String,
    postalCode: String,
    country: String,
    phone: String,
  },
  paymentMethod: { type: String, default: "cod" },
  totalAmount: Number,
  orderStatus: {
    type: String,
    enum: ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"],
    default: "Pending",
  },
  paymentStatus: { type: String, default: "Pending" },
  createdAt: { type: Date, default: Date.now },
});

const ContactSchema = new Schema({
  name: String,
  email: String,
  subject: String,
  message: String,
  createdAt: { type: Date, default: Date.now },
});

module.exports = {
  User: mongoose.model("User", UserSchema),
  Category: mongoose.model("Category", CategorySchema),
  Product: mongoose.model("Product", ProductSchema),
  Cart: mongoose.model("Cart", CartSchema),
  Wishlist: mongoose.model("Wishlist", WishlistSchema),
  Order: mongoose.model("Order", OrderSchema),
  Contact: mongoose.model("Contact", ContactSchema),
};
