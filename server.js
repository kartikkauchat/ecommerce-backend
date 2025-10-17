import express from "express";
import cors from "cors";
import jwt from "jsonwebtoken";

const app = express();
app.use(cors());
app.use(express.json());

const USERS = new Map();
const ORDERS = [];
const PRODUCTS = [
  { id: "p12", title: "iPhone 12 Pro", desc: "clear transparent silicon case", price: 399, image: "iphone-12-pro.jpg" },
  { id: "p13", title: "iPhone 13 Pro", desc: "clear transparent silicon case", price: 399, image: "iphone-13-pro.jpg" },
  { id: "p14", title: "iPhone 14 Pro", desc: "clear transparent silicon case", price: 399, image: "iphone-14-pro.jpg" },
  { id: "p15", title: "iPhone 15 Pro", desc: "clear transparent silicon case", price: 399, image: "iphone-15-pro.jpg" },
  { id: "p16", title: "iPhone 16 Pro", desc: "clear transparent silicon case", price: 399, image: "iphone-16-pro.jpg" },
  { id: "p17", title: "iPhone 17 Pro", desc: "clear transparent silicon case", price: 399, image: "iphone-17-pro.jpg" }
];

// Login without OTP
app.post("/auth/login", (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ error: "Phone required" });
  if (!USERS.has(phone)) USERS.set(phone, { id: `u-${Date.now()}`, phone });
  const user = USERS.get(phone);
  const token = jwt.sign({ userId: user.id, phone }, "secret", { expiresIn: "7d" });
  res.json({ token, user });
});

function auth(req, res, next) {
  const hdr = req.headers.authorization || "";
  const token = hdr.startsWith("Bearer ") ? hdr.slice(7) : null;
  try {
    req.user = jwt.verify(token, "secret");
    next();
  } catch {
    res.status(401).json({ error: "Unauthorized" });
  }
}

app.get("/products", (_, res) => res.json(PRODUCTS));

app.post("/orders", auth, (req, res) => {
  const { productId, address } = req.body;
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return res.status(400).json({ error: "Invalid product" });
  const order = {
    id: `o-${Date.now()}`,
    userId: req.user.userId,
    productId,
    amount: product.price,
    address,
    status: "pending",
    createdAt: new Date().toISOString()
  };
  ORDERS.push(order);
  res.json(order);
});

app.get("/orders/me", auth, (req, res) => {
  res.json(ORDERS.filter(o => o.userId === req.user.userId));
});

// Admin
app.get("/admin/orders", (req, res) => {
  if (req.headers["x-admin-pass"] !== "982329") return res.status(401).json({ error: "Invalid pass" });
  res.json(ORDERS);
});
app.patch("/admin/orders/:id", (req, res) => {
  if (req.headers["x-admin-pass"] !== "982329") return res.status(401).json({ error: "Invalid pass" });
  const order = ORDERS.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: "Not found" });
  order.status = req.body.status || order.status;
  res.json(order);
});

app.listen(3000, () => console.log("Backend running on 3000"));
