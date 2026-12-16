PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS app_events;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS customers;
DROP TABLE IF EXISTS category_hierarchy;

CREATE TABLE category_hierarchy (
    category_id INTEGER PRIMARY KEY,
    category_name TEXT NOT NULL,
    parent_category_id INTEGER REFERENCES category_hierarchy(category_id)
);

CREATE TABLE customers (
    customer_id INTEGER PRIMARY KEY,
    full_name TEXT NOT NULL,
    city TEXT NOT NULL,
    signup_date TEXT NOT NULL,
    referral_code TEXT -- deliberately nullable for 3-valued logic exercises
);

CREATE TABLE products (
    product_id INTEGER PRIMARY KEY,
    sku TEXT UNIQUE NOT NULL,
    product_name TEXT NOT NULL,
    category_id INTEGER NOT NULL REFERENCES category_hierarchy(category_id),
    unit_price NUMERIC NOT NULL CHECK (unit_price > 0)
);

CREATE TABLE orders (
    order_id INTEGER PRIMARY KEY,
    customer_id INTEGER NOT NULL REFERENCES customers(customer_id),
    order_date TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('Delivered', 'Cancelled', 'Returned')),
    coupon_code TEXT -- nullable
);

CREATE TABLE order_items (
    order_item_id INTEGER PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(order_id),
    product_id INTEGER NOT NULL REFERENCES products(product_id),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price_paid NUMERIC NOT NULL CHECK (unit_price_paid >= 0)
);

CREATE TABLE app_events (
    event_id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL,
    session_id TEXT NOT NULL,
    event_name TEXT NOT NULL,
    event_ts TEXT NOT NULL
);

CREATE INDEX idx_orders_customer_date ON orders(customer_id, order_date);
CREATE INDEX idx_items_order ON order_items(order_id);

-- Seed Category Tree (for Recursive CTE)
INSERT INTO category_hierarchy VALUES
(1, 'All Products', NULL),
(2, 'Grocery', 1),
(3, 'Beverages', 1),
(4, 'Oils & Staples', 2),
(5, 'Coffee & Tea', 3);

-- Seed Customers (Customer 5 has zero orders for LEFT JOIN / Anti-Join exercises)
INSERT INTO customers VALUES
(1, 'Aarav Kulkarni', 'Mumbai', '2026-01-05', 'REF-MUM'),
(2, 'Priya Menon', 'Bengaluru', '2026-01-12', NULL),
(3, 'Rohan Verma', 'Delhi-NCR', '2026-02-03', 'REF-DEL'),
(4, 'Sneha Joshi', 'Pune', '2026-02-14', NULL),
(5, 'Kabir Das', 'Hyderabad', '2026-03-01', NULL);

-- Seed Products
INSERT INTO products VALUES
(101, 'SKU-101', 'Cold-Pressed Almond Oil 1L', 4, 600),
(102, 'SKU-102', 'Artisan Arabica Coffee 500g', 5, 450),
(103, 'SKU-103', 'Organic Basmati Rice 5kg', 4, 800);

-- Seed Orders (multi-month for cohort retention & window functions)
INSERT INTO orders VALUES
(1001, 1, '2026-01-10', 'Delivered', 'WELCOME10'),
(1002, 1, '2026-02-15', 'Delivered', NULL),
(1003, 1, '2026-03-20', 'Delivered', 'SAVE5'),
(1004, 2, '2026-01-18', 'Delivered', NULL),
(1005, 2, '2026-02-22', 'Cancelled', 'WELCOME10'),
(1006, 3, '2026-02-08', 'Delivered', NULL),
(1007, 3, '2026-03-11', 'Delivered', NULL),
(1008, 4, '2026-02-20', 'Delivered', 'WELCOME10');

-- Seed Order Items
INSERT INTO order_items VALUES
(1, 1001, 101, 2, 540),
(2, 1001, 102, 1, 405),
(3, 1002, 103, 1, 800),
(4, 1003, 101, 1, 570),
(5, 1004, 102, 2, 450),
(6, 1005, 103, 1, 720),
(7, 1006, 101, 3, 600),
(8, 1007, 102, 2, 450),
(9, 1008, 103, 2, 720);

-- Seed Funnel Events
INSERT INTO app_events VALUES
(1, 1, 'S1', 'view_product', '2026-03-01 10:00:00'),
(2, 1, 'S1', 'add_to_cart', '2026-03-01 10:02:00'),
(3, 1, 'S1', 'checkout', '2026-03-01 10:04:00'),
(4, 1, 'S1', 'purchase', '2026-03-01 10:05:00'),
(5, 2, 'S2', 'view_product', '2026-03-01 11:00:00'),
(6, 2, 'S2', 'add_to_cart', '2026-03-01 11:03:00'),
(7, 2, 'S2', 'checkout', '2026-03-01 11:06:00'),
(8, 3, 'S3', 'view_product', '2026-03-01 12:00:00'),
(9, 3, 'S3', 'add_to_cart', '2026-03-01 12:05:00'),
(10, 4, 'S4', 'view_product', '2026-03-01 13:00:00');
