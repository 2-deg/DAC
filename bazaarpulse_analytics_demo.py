#!/usr/bin/env python3
"""Tested BazaarPulse Python Analytics Demo (Python 3.11, NumPy 2.1, Pandas 2.2, SciPy 1.15)."""
import time
import numpy as np
import pandas as pd
from scipy import stats

# 1. NumPy Vectorization vs Python Loop Benchmark
n = 100_000
rng = np.random.default_rng(42)
qty = rng.integers(1, 6, size=n)
price = rng.uniform(100, 1000, size=n)
disc = rng.uniform(0, 0.25, size=n)

t0 = time.perf_counter()
rev_loop = [qty[i] * price[i] * (1.0 - disc[i]) for i in range(n)]
t_loop = time.perf_counter() - t0

t0 = time.perf_counter()
rev_vec = qty * price * (1.0 - disc)
t_vec = time.perf_counter() - t0

assert np.allclose(rev_loop, rev_vec)
speedup = t_loop / max(t_vec, 1e-9)

# 2. Pandas .loc vs .iloc, Method Chaining, Safe Merge (validate='many_to_one'), GroupBy, Resample
orders = pd.DataFrame({
    "order_id": [101, 102, 103, 104, 105, 106],
    "order_date": pd.to_datetime(["2026-01-05", "2026-01-20", "2026-02-04", "2026-02-19", "2026-03-02", "2026-03-18"]),
    "city": ["Mumbai", "Bengaluru", "Mumbai", "Pune", "Mumbai", "Bengaluru"],
    "sku": ["S1", "S2", "S1", "S3", "S2", "S1"],
    "qty": [2, 1, 3, 2, 4, 1],
    "status": ["Delivered", "Delivered", "Cancelled", "Delivered", "Delivered", "Delivered"]
})
catalog = pd.DataFrame({
    "sku": ["S1", "S2", "S3"],
    "unit_price": [600.0, 450.0, 800.0],
    "category": ["Grocery", "Beverages", "Grocery"]
})

# Method chaining with strict join validation
summary = (
    orders
    .query("status == 'Delivered'")
    .merge(catalog, on="sku", how="left", validate="many_to_one")
    .assign(revenue=lambda d: d["qty"] * d["unit_price"])
)

city_kpi = (
    summary
    .groupby("city", as_index=False)
    .agg(delivered_orders=("order_id", "nunique"), total_rev=("revenue", "sum"))
    .assign(aov=lambda d: d["total_rev"] / d["delivered_orders"])
    .sort_values("total_rev", ascending=False)
)

monthly_rev = summary.set_index("order_date")["revenue"].resample("ME").sum()

# Verify .loc inclusive vs .iloc exclusive
s = pd.Series([10, 20, 30, 40, 50], index=[0, 1, 2, 3, 4])
assert len(s.loc[1:3]) == 3 and len(s.iloc[1:3]) == 2
assert float(summary["revenue"].sum()) == 5650.0  # 1200 + 450 + 1600 + 1800 + 600
assert len(monthly_rev) == 3

print(f"TESTED OK | Vectorization speedup: {speedup:.1f}x | Delivered Rev: INR {summary['revenue'].sum():,.2f}")
print(city_kpi.to_string(index=False))
