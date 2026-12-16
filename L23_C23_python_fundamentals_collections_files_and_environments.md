# M05-C23-L23: Python Fundamentals, Collections, Files & Environments

- **Level:** Intermediate | **Prerequisites:** `M01-C04-L04` | **Estimated Study Time:** 55 minutes
- **Learning Outcomes:**
  1. Write clean, modular Python functions using lists, dicts, sets, tuples, and comprehensions.
  2. Read/write CSV and JSON files safely with `pathlib.Path`, context managers (`with open(...)`), and explicit `try/except` error handling.
  3. Isolate project dependencies using virtual environments (`venv`, `requirements.txt`) and reproducible notebooks/scripts.

## 1. Motivating Problem (BazaarPulse Commerce)
Mira receives 30 daily JSON logs from BazaarPulse's delivery partners. Excel chokes on nested JSON; SQL isn't connected to her laptop folder yet. In 25 lines of standard-library Python (`pathlib`, `json`, `csv`), she parses all 30 files, catches malformed records cleanly, and outputs a unified CSV.

## 2. Intuition First
Python is the analyst's **Swiss Army knife**: readable like pseudocode, backed by C-compiled numerical libraries (`NumPy`, `Pandas`, `SciPy`), and capable of automating any repetitive workflow that breaks spreadsheets.

## 3. Core Collections & Time Complexity
| Structure | Ordered? | Mutable? | Lookup Speed | Best Analytics Use |
| :--- | :---: | :---: | :---: | :--- |
| `list` | Yes | Yes | $O(n)$ | Ordered sequences, accumulating records |
| `tuple` | Yes | **No** | $O(n)$ | Immutable coordinates, composite dictionary keys `(city, sku)` |
| `dict` | Yes (3.7+) | Yes | **$O(1)$** | Fast SKU-to-price hash maps, JSON payloads |
| `set` | No | Yes | **$O(1)$** | Fast deduplication and membership checks (`id in active_ids`) |

## 4. Worked Example (Tested Python 3.11)
```python
from pathlib import Path

def safe_aov(total_revenue: float, delivered_orders: int) -> float:
    """Compute AOV safely without ZeroDivisionError."""
    if delivered_orders <= 0:
        return 0.0
    return round(total_revenue / delivered_orders, 2)

# Fast O(1) lookup using a dict (avoid O(n) list scans inside loops!)
sku_prices = {"SKU-101": 600.0, "SKU-102": 450.0}
orders = [("SKU-101", 2), ("SKU-999", 1)]
total = sum(sku_prices.get(sku, 0.0) * qty for sku, qty in orders)  # 1200.0
```

## 5. Real-World Usage, Trade-Offs & Boundaries
- **Notebooks vs. `.py` Scripts:** Use Jupyter Notebooks for interactive EDA and storytelling; refactor reusable cleaning/modeling logic into version-controlled `.py` modules with unit tests so hidden out-of-order cell state never corrupts production numbers!
- **Environments:** Always pin dependencies (`python -m venv .venv && pip freeze > requirements.txt` or `uv`/`conda`) so `"works on my machine"` never breaks a colleague's run.

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Using a mutable default argument (`def add_item(x, items=[]):`) — the list persists across function calls! Always use `items=None`.
- **Mistake 2:** Catching bare `except:` silently, hiding genuine bugs instead of catching specific exceptions (`ValueError`, `KeyError`, `FileNotFoundError`).
- **Misconception Check:** *Is `if customer_id in list_of_100k_ids:` fast in Python?* → **No** ($O(n)$ linear scan per check!). Convert to a `set` once for $O(1)$ membership testing.

## 7. Analogy & Its Limits
- **Analogy:** A virtual environment (`venv`) is a **dedicated clean kitchen per recipe** so changing one spice version (e.g., Pandas 2.x vs 3.x) doesn't spoil last month's financial model.
- **Limit:** Pure Python loops are slow on millions of numbers because of dynamic type checking — delegate numeric loops to NumPy/Pandas/Polars (`L24–L27`).

## 8. Visual Specification
```mermaid
flowchart LR
  ENV["Isolated venv
(Pinned packages)"] --> IN["Safe I/O
pathlib + with open()"]
  IN --> PROC["Modular Functions
+ Type Hints + try/except"]
  PROC --> OUT["Verified Output
CSV / Parquet / Plot"]
```
*Alt text:* Reproducible Python analytics workflow from isolated virtual environment and safe file I/O to modular functions and verified outputs.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Why is `sku_prices.get(sku, 0.0)` safer than `sku_prices[sku]` when processing raw vendor feeds?
   - **Solution:** `dict[key]` raises a `KeyError` and crashes the script on an unseen SKU; `.get(key, default)` handles missing keys gracefully (though you should also log unknown SKUs!).
2. **Q2:** What is the output of `len({1, 2, 2, 3, 3, 3})`?
   - **Solution:** `3` (sets store only unique hashable elements).

## 10. Revision Summary & References
- Use `dict`/`set` for $O(1)$ lookups, `pathlib` + context managers for file safety, and isolated virtual environments for reproducibility.
- **References:** `SRC-006` (PyData Ecosystem), Python 3.11 Standard Library (locally verified).
