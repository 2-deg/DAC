# M11-C51-L51: Data Formats (CSV, JSON, Parquet) & REST APIs for Analysts

- **Level:** Advanced | **Prerequisites:** `M05-C23-L23` | **Estimated Study Time:** 55 minutes
- **Learning Outcomes:**
  1. Compare **CSV**, **JSON / JSONL**, and **Apache Parquet** across storage layout (row vs. columnar), schema preservation, and analytical scan speed.
  2. Consume paginated **REST APIs** cleanly (HTTP status codes, rate limits, exponential backoff, secrets in environment variables).
  3. Explain why columnar Parquet enables **predicate & projection pushdown** (`SRC-007`).

## 1. Motivating Problem (BazaarPulse Commerce)
Dev Sharma compares storing 20 million BazaarPulse order rows as a `3.2 GB` CSV vs. a `380 MB` **Parquet** file. Running `SELECT city, SUM(net_rev)` on CSV scans all `3.2 GB` and guesses data types on every read; running the same query on Parquet reads **only 2 columns (`~24 MB`)** with exact preserved schemas in under a second!

## 2. Format Comparison Matrix
| Format | Layout | Schema Embedded? | Compression | Best Use Case |
| :--- | :--- | :---: | :--- | :--- |
| **CSV** | Row-based plain text | **No** (leading zeros & dates break!) | Poor | Human interchange, small exports (<50 MB) |
| **JSON / JSONL** | Hierarchical text | Partial (types, no fixed table) | Poor | REST API payloads, nested event telemetry |
| **Parquet** | **Columnar binary** | **Yes** (strict types + row-group stats) | **Excellent (5–10x)** | Data lakes, DuckDB/Polars/Spark analytics |

## 3. REST API Best Practices for Analysts
- **Never hardcode API keys** in notebooks or Git — read from `os.environ["API_KEY"]` (`.env` in `.gitignore`).
- **Handle Pagination & Rate Limits (`429 Too Many Requests`):** Loop `next_page_token` / cursor, honor `Retry-After`, and log raw JSONL responses to a bronze landing zone before flattening.

## 4. Worked Example: Flattening Nested JSON Safely
```python
# Standard-library Python pattern (safe for missing nested keys)
payload = {"order_id": "BP-1", "customer": {"city": "Mumbai"}}
city = payload.get("customer", {}).get("city", "UNKNOWN")
```

## 5. Common Mistakes & Misconception Checks
- **Mistake 1:** Opening a CSV with 16-digit credit/transaction IDs in Excel and saving — Excel silently truncates digits past 15 to zeros!
- **Misconception Check:** *Why is Parquet slower than CSV if you want to append 1 single row every millisecond?* → Columnar Parquet writes immutable compressed row groups; batch appends (or use an OLTP DB / streaming table format like Iceberg/Delta) instead.

## 6. Analogy & Its Limits
- **Analogy:** CSV is a printed book you must flip page-by-page to sum one column; Parquet stores each column in its own tightly compressed binder with an index of min/max values per chapter.
- **Limit:** Parquet is binary — humans cannot open it in Notepad without a viewer/CLI (`duckdb`, `pyarrow`, `polars`).

## 7. Visual Specification
```mermaid
flowchart LR
  API["REST API
(Paginated JSON)"] --> BRZ["Bronze: Raw JSONL"]
  BRZ --> SLV["Silver: Typed Columnar
Parquet (5-10x smaller)"]
  SLV --> QRY["DuckDB / Polars / Warehouse
(Reads only needed columns)"]
```
*Alt text:* Ingestion pipeline converting paginated REST API JSON into raw JSONL and compressed columnar Parquet for fast analytical queries.

## 8. Practice Questions & Complete Solutions
1. **Q1:** Why does Parquet preserve `pin_code = "00412"` reliably while CSV often corrupts it to `412`?
   - **Solution:** Parquet embeds explicit column data types (`STRING`/`UTF8`) in its file footer metadata; CSV has no schema, so readers guess integer types.
2. **Q2:** What does HTTP status `429` indicate when pulling data from an external API?
   - **Solution:** **Too Many Requests (rate limit exceeded)** — pause using exponential backoff or the `Retry-After` header rather than hammering the endpoint.

## 9. Revision Summary & References
- Use JSONL for raw API capture, Parquet for analytical storage, and environment variables for API credentials.
- **References:** `SRC-007` (Polars Lazy API & Parquet Pushdown).
