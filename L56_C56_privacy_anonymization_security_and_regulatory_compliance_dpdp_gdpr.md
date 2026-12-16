# M12-C56-L56: Privacy, Anonymization, Security & Regulatory Compliance (DPDP/GDPR)

- **Level:** Advanced | **Prerequisites:** `M12-C55-L55` | **Estimated Study Time:** 55 minutes
- **Learning Outcomes:**
  1. Classify **Direct Identifiers** (name, phone, email, Aadhaar/SSN) vs. **Quasi-Identifiers** (PIN code + DOB + gender) and explain **Re-Identification Attacks**.
  2. Apply **Data Minimization**, **Pseudonymization (Salted Hashing)**, **Aggregation / k-Anonymity**, and **Differential Privacy** intuition.
  3. Understand core analyst responsibilities under **India's Digital Personal Data Protection (DPDP) Act** and **EU GDPR** (purpose limitation, consent, deletion requests — *educational overview, not legal advice*).

## 1. Motivating Problem (BazaarPulse Commerce)
A partner university requests an "anonymized" BazaarPulse order dataset. Mira deletes `full_name`, `email`, and `phone` — leaving `pin_code`, `birth_date`, `gender`, and exact `order_timestamp`. Arjun warns her: combining just **PIN code + birth date + gender** uniquely identifies a large majority of individuals (**re-identification via quasi-identifiers**)! She generalizes `birth_date` to `age_band` (`25–34`), `pin_code` to `city`, and enforces **$k$-anonymity ($k \ge 10$)** before sharing.

## 2. Privacy Engineering Toolkit for Analysts
- **Data Minimization:** Don't pull PII columns into your query or laptop if you don't need them!
- **Pseudonymization vs. True Anonymization:**
  - *Pseudonymization:* Replacing `phone` with `SHA256(salt + phone)` (reversible if the salt/lookup table exists → still regulated personal data under GDPR/DPDP!).
  - *True Anonymization:* Aggregating, generalizing quasi-identifiers, enforcing **$k$-anonymity** (every combination of quasi-identifiers appears in at least $k$ rows), or adding calibrated statistical noise (**Differential Privacy**).
- **Zero External PII Upload Rule:** **NEVER** upload real customer PII, credentials, health records, or confidential financial ledgers to public LLMs, free online chart generators, or unapproved personal cloud drives!

## 3. Regulatory Principles (Educational Overview — Consult Legal Counsel for Specific Compliance)
- **India DPDP Act & EU GDPR Shared Core Principles:**
  1. **Purpose Limitation:** Use personal data only for the lawful, consented purpose collected.
  2. **Storage Limitation & Right to Erasure:** Support deletion/anonymization of a user's records cleanly without breaking historical aggregate revenue (decouple `customer_id` PII from anonymized financial facts!).
  3. **Breach Accountability:** Encrypt data at rest and in transit; never email raw customer CSVs as unencrypted attachments!

## 4. Common Mistakes & Misconception Checks
- **Mistake 1:** Hashing phone numbers with **unsalted MD5/SHA-256** and calling it "anonymous" — an attacker can hash all 10-digit Indian phone numbers in minutes via a rainbow table and reverse 100% of them!
- **Misconception Check:** *Does deleting the `name` and `email` columns make a table truly anonymous?* → **No!** Quasi-identifiers (exact location + timestamp + demographics) routinely re-identify individuals.

## 5. Analogy & Its Limits
- **Analogy:** Deleting someone's name while leaving their exact birthday, postal code, and daily coffee order is like blurring a person's face in a photo while leaving their unique license plate and uniform visible.
- **Limit:** Over-aggressive noise or generalization reduces analytical precision; balance privacy guarantees against utility with Legal/Security review.

## 6. Visual Specification
```mermaid
flowchart LR
  PII["Raw Table with PII"] --> MIN["1. Drop Direct Identifiers
(Name, Phone, Email, Gov ID)"]
  MIN --> GEN["2. Generalize Quasi-Identifiers
(City, Age Band, Date Day)"]
  GEN --> KAN["3. Verify k-Anonymity (k >= 10)
Before External Sharing"]
```
*Alt text:* Three-step anonymization pipeline dropping direct identifiers, generalizing quasi-identifiers, and verifying k-anonymity before sharing.

## 7. Practice Questions & Complete Solutions
1. **Q1:** Why is unsalted `SHA256(phone_number)` easily reversible?
   - **Solution:** The space of valid phone numbers is small (~$10^{10}$); an attacker can pre-compute SHA-256 hashes for all possible phone numbers and match them instantly.
2. **Q2:** How can an analytics warehouse honor a user's "Right to Erasure" without distorting historical 2025 company revenue?
   - **Solution:** Separate PII into a dedicated `dim_customer_pii` table; erase/overwrite the PII record while retaining the anonymized surrogate key `customer_sk` in `fact_orders` so financial totals remain intact.

## 8. Revision Summary & References
- Minimize PII exposure, guard against quasi-identifier re-identification, never upload sensitive data to external tools, and decouple PII from financial fact tables.
- **References:** `SRC-016` (Airbnb Privacy & Data Stewardship Practices); Indian DPDP Act / EU GDPR general statutory principles (educational summary).
