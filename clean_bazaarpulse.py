#!/usr/bin/env python3
"""Reproducible BazaarPulse Data Cleaning Pipeline with Decision Log (V7)."""
import hashlib
import json
from pathlib import Path
import pandas as pd

ROOT = Path("/working_dir/c_26921aa52742f4f7/DATA_ANALYTICS_UNIVERSE")
raw_path = ROOT / "datasets/bazaarpulse_orders_raw.csv"
clean_path = ROOT / "datasets/bazaarpulse_orders_clean.csv"
log_path = ROOT / "data_cleaning/cleaning_decision_log.json"

df = pd.read_csv(raw_path, dtype={"order_id": str, "customer_id": str})
raw_rows = len(df)

# Step 1: Exact deduplication on order_id (webhook retry defect)
dup_count = int(df.duplicated(subset=["order_id"]).sum())
df = df.drop_duplicates(subset=["order_id"], keep="first").copy()

# Step 2: City canonicalization (strip whitespace, title-case, alias map)
city_alias = {"bombay": "Mumbai", "mumbai": "Mumbai", "bengaluru": "Bengaluru", "delhi-ncr": "Delhi-NCR", "hyderabad": "Hyderabad", "pune": "Pune"}
df["city"] = df["city"].str.strip().str.lower().map(city_alias)
assert df["city"].isna().sum() == 0, "Unmapped city found!"

# Step 3: Mixed date parsing & impossible future-date quarantine
parsed_iso = pd.to_datetime(df["order_date"], format="%Y-%m-%d", errors="coerce")
parsed_dmy = pd.to_datetime(df["order_date"], format="%d/%m/%Y", errors="coerce")
df["order_date"] = parsed_iso.fillna(parsed_dmy)
future_mask = df["order_date"] > pd.Timestamp("2026-10-01")
future_dropped = int(future_mask.sum())
df = df[~future_mask].copy()

# Step 4: Currency string stripping & negative-sign error quarantine
df["order_value_inr"] = df["order_value"].astype(str).str.replace("INR", "", regex=False).str.strip().astype(float)
neg_mask = df["order_value_inr"] < 0
neg_dropped = int(neg_mask.sum())
df = df[~neg_mask].copy()

# Step 5: Preserve legitimate B2B corporate outliers (flag, DO NOT DROP!)
df["is_high_value_b2b"] = df["segment"] == "B2B_Corporate"
b2b_count = int(df["is_high_value_b2b"].sum())

# Step 6: Preserve MNAR missing ratings as NaN + explicit indicator (DO NOT mean-impute!)
df["rating_missing_flag"] = df["rating"].isna().astype(int)
missing_ratings = int(df["rating_missing_flag"].sum())

df_clean = df[["order_id", "customer_id", "city", "order_date", "order_value_inr", "delivery_minutes", "rating", "rating_missing_flag", "segment", "is_high_value_b2b"]]
df_clean.to_csv(clean_path, index=False)

def sha256(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()

decision_log = {
    "raw_rows": raw_rows,
    "clean_rows": len(df_clean),
    "decisions": [
        {"step": 1, "defect": "Webhook retry duplicates", "action": "drop_duplicates(order_id)", "rows_affected": dup_count},
        {"step": 2, "defect": "City casing & 'Bombay' alias", "action": "canonical_alias_map", "rows_affected": "all standardized"},
        {"step": 3, "defect": "Mixed YYYY-MM-DD / DD/MM/YYYY + 1 future 2029 date", "action": "dual_format_parse + quarantine future date", "rows_affected": future_dropped},
        {"step": 4, "defect": "Mixed 'INR ' prefix + 2 negative order values", "action": "strip currency + quarantine negative values", "rows_affected": neg_dropped},
        {"step": 5, "defect": "2 B2B_Corporate orders > INR 48,000", "action": "RETAINED & flagged (legitimate bulk orders; dropping would understate revenue by ~INR 100.9k)", "rows_affected": b2b_count},
        {"step": 6, "defect": "MNAR missing ratings correlated with slow delivery", "action": "RETAINED as NaN + missingness flag (mean imputation would mask dissatisfaction)", "rows_affected": missing_ratings}
    ],
    "raw_sha256": sha256(raw_path),
    "clean_sha256": sha256(clean_path),
    "clean_total_revenue_inr": round(float(df_clean["order_value_inr"].sum()), 2)
}
log_path.write_text(json.dumps(decision_log, indent=2), encoding="utf-8")
print(json.dumps(decision_log, indent=2))
