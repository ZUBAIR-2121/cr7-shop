-- ============================================================
--  CR7 SHOP — MySQL Database
--  File: cr7_shop.sql
--  Usage: mysql -u root -p < cr7_shop.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS cr7_shop;
USE cr7_shop;

-- ============================================================
--  TABLE 1: users
--  Source: Login.js  (email + password fields)
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id            INT           AUTO_INCREMENT PRIMARY KEY,
  email         VARCHAR(255)  NOT NULL UNIQUE,
  password      VARCHAR(255)  NOT NULL,          -- store hashed (bcrypt)
  created_at    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
--  TABLE 2: products
--  Source: data/products.js
-- ============================================================
CREATE TABLE IF NOT EXISTS products (
  id            INT           AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(255)  NOT NULL,
  price         DECIMAL(10,2) NOT NULL,
  image         VARCHAR(255)  NOT NULL,
  created_at    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
--  TABLE 3: cart_items
--  Source: Cart.js  (item.name, item.price, item.qty, item.image)
--  Linked to: users + products
-- ============================================================
CREATE TABLE IF NOT EXISTS cart_items (
  id            INT           AUTO_INCREMENT PRIMARY KEY,
  user_id       INT           NOT NULL,
  product_id    INT           NOT NULL,
  qty           INT           NOT NULL DEFAULT 1,
  added_at      TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,

  UNIQUE KEY unique_user_product (user_id, product_id)  -- no duplicate rows
);

-- ============================================================
--  TABLE 4: orders
--  (For when cart is checked out — future ready)
-- ============================================================
CREATE TABLE IF NOT EXISTS orders (
  id            INT           AUTO_INCREMENT PRIMARY KEY,
  user_id       INT           NOT NULL,
  total_amount  DECIMAL(10,2) NOT NULL,
  status        ENUM('pending','confirmed','shipped','delivered','cancelled')
                              DEFAULT 'pending',
  ordered_at    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================================
--  TABLE 5: order_items
--  (Snapshot of what was in cart at checkout time)
-- ============================================================
CREATE TABLE IF NOT EXISTS order_items (
  id            INT           AUTO_INCREMENT PRIMARY KEY,
  order_id      INT           NOT NULL,
  product_id    INT           NOT NULL,
  product_name  VARCHAR(255)  NOT NULL,   -- snapshot (product may change later)
  product_price DECIMAL(10,2) NOT NULL,   -- snapshot
  qty           INT           NOT NULL,

  FOREIGN KEY (order_id)   REFERENCES orders(id)   ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
);

-- ============================================================
--  SEED DATA — Products (from your products.js)
-- ============================================================
INSERT INTO products (id, name, price, image) VALUES
  (1, "Men's CR7 Printed Hoodie",           2000.00, '/images/hoodie.jpg'),
  (2, 'CR7 Play It Cool Gift PERFUME',      1500.00, '/images/Set.jpg'),
  (3, 'Cristiano Ronaldo Poster',           5000.00, '/images/poster.jpg'),
  (4, 'CR7 Printed OG Sturds',             12000.00, '/images/shoes.jpg'),
  (5, 'Cool CR7 Mobile Cover',              5000.00, '/images/cover.jpg'),
  (6, 'OG Jersey REAL Madrid CR7 Edition',  5000.00, '/images/jersey.jpg');

-- ============================================================
--  SEED DATA — Demo User  (password = "test123" → bcrypt hash)
-- ============================================================
INSERT INTO users (email, password) VALUES
  ('demo@cr7shop.com', '$2b$10$exampleHashedPasswordHere');

-- ============================================================
--  USEFUL VIEWS
-- ============================================================

-- View: Full cart of every user with product details
CREATE OR REPLACE VIEW view_cart_details AS
SELECT
  u.id          AS user_id,
  u.email,
  p.id          AS product_id,
  p.name        AS product_name,
  p.price,
  p.image,
  c.qty,
  (p.price * c.qty) AS item_total
FROM cart_items c
JOIN users    u ON u.id = c.user_id
JOIN products p ON p.id = c.product_id;

-- View: Order summary with user info
CREATE OR REPLACE VIEW view_order_summary AS
SELECT
  o.id           AS order_id,
  u.email,
  o.total_amount,
  o.status,
  o.ordered_at,
  COUNT(oi.id)   AS total_items
FROM orders o
JOIN users       u  ON u.id  = o.user_id
JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.id;

-- ============================================================
--  USEFUL QUERIES (copy-paste ready)
-- ============================================================

-- 1. See all products
-- SELECT * FROM products;

-- 2. See a specific user's cart
-- SELECT * FROM view_cart_details WHERE email = 'demo@cr7shop.com';

-- 3. Get cart total for a user
-- SELECT email, SUM(item_total) AS cart_total
-- FROM view_cart_details
-- WHERE user_id = 1;

-- 4. All orders with status
-- SELECT * FROM view_order_summary;

-- 5. Delete a cart item
-- DELETE FROM cart_items WHERE user_id = 1 AND product_id = 3;

-- 6. Update qty in cart
-- UPDATE cart_items SET qty = 3 WHERE user_id = 1 AND product_id = 2;
