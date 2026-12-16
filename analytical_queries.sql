-- BazaarPulse Verified Analytical SQL Suite (SQLite-compatible; PostgreSQL equivalents in lessons)

-- === q1_null_trap_count ===
SELECT
            COUNT(*) AS total_orders,
            COUNT(coupon_code) AS orders_with_coupon,
            SUM(CASE WHEN coupon_code != 'WELCOME10' THEN 1 ELSE 0 END) AS naive_not_welcome10,
            SUM(CASE WHEN COALESCE(coupon_code, '') != 'WELCOME10' THEN 1 ELSE 0 END) AS safe_not_welcome10
        FROM orders;

-- === q2_anti_join_no_orders ===
SELECT c.customer_id, c.full_name, c.city
        FROM customers c
        LEFT JOIN orders o ON c.customer_id = o.customer_id
        WHERE o.order_id IS NULL;

-- === q3_recursive_category_tree ===
WITH RECURSIVE cat_tree AS (
            SELECT category_id, category_name, parent_category_id, 0 AS depth, category_name AS path
            FROM category_hierarchy
            WHERE parent_category_id IS NULL
            UNION ALL
            SELECT ch.category_id, ch.category_name, ch.parent_category_id, ct.depth + 1, ct.path || ' > ' || ch.category_name
            FROM category_hierarchy ch
            JOIN cat_tree ct ON ch.parent_category_id = ct.category_id
        )
        SELECT category_id, depth, path FROM cat_tree ORDER BY category_id;

-- === q4_window_running_total_and_lag ===
WITH order_rev AS (
            SELECT o.order_id, o.customer_id, o.order_date,
                   SUM(oi.quantity * oi.unit_price_paid) AS net_rev
            FROM orders o
            JOIN order_items oi ON o.order_id = oi.order_id
            WHERE o.status = 'Delivered'
            GROUP BY o.order_id, o.customer_id, o.order_date
        )
        SELECT
            customer_id, order_id, order_date, net_rev,
            ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date) AS order_seq,
            SUM(net_rev) OVER (PARTITION BY customer_id ORDER BY order_date ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_ltv,
            LAG(net_rev) OVER (PARTITION BY customer_id ORDER BY order_date) AS prev_order_rev
        FROM order_rev
        ORDER BY customer_id, order_date;

-- === q5_cohort_retention ===
WITH delivered AS (
            SELECT customer_id, strftime('%Y-%m', order_date) AS order_month
            FROM orders
            WHERE status = 'Delivered'
        ),
        first_month AS (
            SELECT customer_id, MIN(order_month) AS cohort_month
            FROM delivered
            GROUP BY customer_id
        ),
        cohort_activity AS (
            SELECT
                f.cohort_month,
                (CAST(strftime('%Y', d.order_month || '-01') AS INTEGER) - CAST(strftime('%Y', f.cohort_month || '-01') AS INTEGER)) * 12
                + (CAST(strftime('%m', d.order_month || '-01') AS INTEGER) - CAST(strftime('%m', f.cohort_month || '-01') AS INTEGER)) AS month_offset,
                COUNT(DISTINCT d.customer_id) AS active_customers
            FROM first_month f
            JOIN delivered d ON f.customer_id = d.customer_id
            GROUP BY f.cohort_month, month_offset
        )
        SELECT
            cohort_month, month_offset, active_customers,
            ROUND(100.0 * active_customers / FIRST_VALUE(active_customers) OVER (PARTITION BY cohort_month ORDER BY month_offset), 1) AS retention_pct
        FROM cohort_activity
        ORDER BY cohort_month, month_offset;

-- === q6_conversion_funnel ===
SELECT
            COUNT(DISTINCT CASE WHEN event_name = 'view_product' THEN user_id END) AS step1_view,
            COUNT(DISTINCT CASE WHEN event_name = 'add_to_cart' THEN user_id END) AS step2_cart,
            COUNT(DISTINCT CASE WHEN event_name = 'checkout' THEN user_id END) AS step3_checkout,
            COUNT(DISTINCT CASE WHEN event_name = 'purchase' THEN user_id END) AS step4_purchase
        FROM app_events;

-- === q7_explain_query_plan ===
EXPLAIN QUERY PLAN
        SELECT * FROM orders WHERE customer_id = 1 AND order_date >= '2026-02-01';
