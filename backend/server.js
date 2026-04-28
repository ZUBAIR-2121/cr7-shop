// ============================================================
//  server.js  —  CR7 Shop Backend (Node.js + Express)
//  Run: node server.js
// ============================================================

const express    = require("express");
const cors       = require("cors");
const bcrypt     = require("bcrypt");
const jwt        = require("jsonwebtoken");
const db         = require("./db");

const app  = express();
const PORT = 5000;
const JWT_SECRET = "cr7_secret_key_change_in_production";

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

// ── Middleware: verify JWT token ──────────────────────────────
function verifyToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // "Bearer <token>"
  if (!token) return res.status(401).json({ error: "No token provided" });

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ error: "Invalid token" });
    req.userId = decoded.id;
    next();
  });
}

// ============================================================
//  AUTH ROUTES
// ============================================================

// ── POST /api/register ───────────────────────────────────────
app.post("/api/register", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ error: "Email and password required" });

  if (password.length < 6)
    return res.status(400).json({ error: "Password must be at least 6 characters" });

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const sql = "INSERT INTO users (email, password) VALUES (?, ?)";
    db.query(sql, [email, hashedPassword], (err, result) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY")
          return res.status(409).json({ error: "Email already registered" });
        return res.status(500).json({ error: "Database error" });
      }
      res.status(201).json({ message: "Account created successfully!" });
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// ── POST /api/login ──────────────────────────────────────────
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ error: "Please fill in all fields" });

  const sql = "SELECT * FROM users WHERE email = ?";
  db.query(sql, [email], async (err, results) => {
    if (err) return res.status(500).json({ error: "Database error" });
    if (results.length === 0)
      return res.status(401).json({ error: "Invalid email or password" });

    const user = results[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match)
      return res.status(401).json({ error: "Invalid email or password" });

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: "7d",
    });

    res.json({
      message: "Login successful!",
      token,
      user: { id: user.id, email: user.email },
    });
  });
});

// ============================================================
//  PRODUCT ROUTES
// ============================================================

// ── GET /api/products ────────────────────────────────────────
app.get("/api/products", (req, res) => {
  db.query("SELECT * FROM products", (err, results) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.json(results);
  });
});

// ============================================================
//  CART ROUTES  (all protected — need JWT)
// ============================================================

// ── GET /api/cart  →  get logged-in user's cart ──────────────
app.get("/api/cart", verifyToken, (req, res) => {
  const sql = `
    SELECT
      c.id        AS cart_id,
      c.qty,
      p.id        AS product_id,
      p.name,
      p.price,
      p.image,
      (p.price * c.qty) AS item_total
    FROM cart_items c
    JOIN products p ON p.id = c.product_id
    WHERE c.user_id = ?
  `;
  db.query(sql, [req.userId], (err, results) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.json(results);
  });
});

// ── POST /api/cart  →  add item to cart ──────────────────────
app.post("/api/cart", verifyToken, (req, res) => {
  const { product_id, qty } = req.body;
  if (!product_id) return res.status(400).json({ error: "product_id required" });

  const quantity = qty || 1;

  // If item already exists → increase qty, else insert new row
  const sql = `
    INSERT INTO cart_items (user_id, product_id, qty)
    VALUES (?, ?, ?)
    ON DUPLICATE KEY UPDATE qty = qty + ?
  `;
  db.query(sql, [req.userId, product_id, quantity, quantity], (err) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.json({ message: "Item added to cart" });
  });
});

// ── PUT /api/cart/:product_id  →  update qty ─────────────────
app.put("/api/cart/:product_id", verifyToken, (req, res) => {
  const { qty } = req.body;
  const { product_id } = req.params;

  if (qty <= 0) {
    // qty reached 0 → remove item
    db.query(
      "DELETE FROM cart_items WHERE user_id = ? AND product_id = ?",
      [req.userId, product_id],
      (err) => {
        if (err) return res.status(500).json({ error: "Database error" });
        res.json({ message: "Item removed from cart" });
      }
    );
  } else {
    db.query(
      "UPDATE cart_items SET qty = ? WHERE user_id = ? AND product_id = ?",
      [qty, req.userId, product_id],
      (err) => {
        if (err) return res.status(500).json({ error: "Database error" });
        res.json({ message: "Cart updated" });
      }
    );
  }
});

// ── DELETE /api/cart/:product_id  →  remove one item ─────────
app.delete("/api/cart/:product_id", verifyToken, (req, res) => {
  db.query(
    "DELETE FROM cart_items WHERE user_id = ? AND product_id = ?",
    [req.userId, req.params.product_id],
    (err) => {
      if (err) return res.status(500).json({ error: "Database error" });
      res.json({ message: "Item removed" });
    }
  );
});

// ── DELETE /api/cart  →  clear entire cart ───────────────────
app.delete("/api/cart", verifyToken, (req, res) => {
  db.query(
    "DELETE FROM cart_items WHERE user_id = ?",
    [req.userId],
    (err) => {
      if (err) return res.status(500).json({ error: "Database error" });
      res.json({ message: "Cart cleared" });
    }
  );
});

// ============================================================
//  START SERVER
// ============================================================
app.listen(PORT, () => {
  console.log(`✅ CR7 Shop backend running on http://localhost:${PORT}`);
});
