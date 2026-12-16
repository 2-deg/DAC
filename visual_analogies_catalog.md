# Visual Analogies & Breakdown Limits Catalog (V14)

Every analogy accelerates intuition first, then explicitly states **where it breaks down** so learners never build fragile mental models.

| ID | Module | Concept | Core Visual Analogy | Where the Analogy Breaks Down |
| :--- | :--- | :--- | :--- | :--- |
| `AN-01` | `M01` | Measurement Scales | Jersey numbers (Nominal), race ranks 1st/2nd/3rd (Ordinal), calendar years (Interval), race times in seconds (Ratio) | Engineered indices like credit scores (300–900) sit between ordinal and interval |
| `AN-02` | `M01` | Weighted Averages | Mixing 10L of 92°C water with 1L of 70°C water yields 90°C, not 81°C | Nonlinear compounding rates (e.g., viral K-factors) do not mix linearly like water |
| `AN-03` | `M02` | Base-Rate Fallacy | Metal detector beeping on 90% of 10 needles and 5% of 1,000 straws — most beeps are still straw | Dependent/correlated tests do not multiply likelihood ratios independently |
| `AN-04` | `M02` | Confidence Intervals | Ring-toss onto a fixed peg in the ground: the throwing method captures the peg 95% of tosses | CIs measure sampling noise only — zero protection against measurement or coverage bias |
| `AN-05` | `M03` | Dynamic Array `#SPILL!` | Pouring water from one faucet (`F2`) into an ice tray; any object sitting in a slot blocks the flow | Unlike water, Excel Tables (`Ctrl+T`) rigidly forbid spilling even into empty columns |
| `AN-06` | `M04` | SQL `NULL` 3-Valued Logic | Asking if the hidden number inside a sealed envelope equals 10 → strictly Unknown | `GROUP BY` and `DISTINCT` break the envelope rule by grouping all `NULL`s into one bucket |
| `AN-07` | `M04` | Composite B-Tree Index | Phonebook sorted by `(Last_Name, First_Name)`: instant for Last Name, useless for First Name alone | Columnar cloud warehouses use partition pruning & zone maps instead of B-trees |
| `AN-08` | `M05` | NumPy Vectorization | Forklift moving an entire pallet of identical bricks at once vs. wheelbarrow moving one brick per trip | Intermediate vectorized expressions allocate full temporary RAM arrays |
| `AN-09` | `M06` | Legitimate Outliers | Fire department deleting the biggest wildfire of the year so "average fire size" looks tidy | In OLS regression, one extreme leverage point can genuinely rotate the slope — model separately |
| `AN-10` | `M08` | DAX Filter Context | Stack of colored glass lenses over a database; `CALCULATE` swaps or removes lenses on the fly | Nested iterators (`SUMX`) trigger context transitions that can cause severe query latency |
| `AN-11` | `M10` | CUPED Variance Reduction | Measuring each runner's improvement vs. last month's personal time instead of raw finish times | Cannot reduce variance for brand-new users with zero pre-experiment history |
| `AN-12` | `M12` | Prompt Injection | The SQL Injection (`'; DROP TABLE`) of the AI era: untrusted text escapes its box to act as instructions | Unlike deterministic SQL parameterized queries, LLM defenses require layered schema/permission isolation |
