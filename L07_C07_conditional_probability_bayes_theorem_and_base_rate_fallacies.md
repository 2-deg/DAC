# M02-C07-L07: Conditional Probability, Bayes' Theorem & Base-Rate Fallacies

- **Level:** Beginner-Intermediate | **Prerequisites:** `M02-C06-L06` | **Estimated Study Time:** 55 minutes
- **Learning Outcomes:**
  1. Compute joint, marginal, and conditional probabilities from contingency tables.
  2. Apply Bayes' Theorem and natural-frequency trees to update prior probabilities with new evidence.
  3. Spot and correct the Base-Rate Fallacy and Prosecutor's Fallacy ($P(A\mid B) \neq P(B\mid A)$).

## 1. Motivating Problem (BazaarPulse Commerce)
BazaarPulse's payment-fraud vendor boasts: *"Our model catches **90%** of fraudulent orders and has only a **5%** false-positive rate!"* Tara asks Mira: *"If the model flags an order as fraud, is there a 90% chance it's actually fraud?"* Because only **1%** of all BazaarPulse orders are genuinely fraudulent (the **base rate**), Mira applies Bayes' Theorem and discovers that only **15.38%** of flagged orders are actually fraud — blocking flagged orders automatically would infuriate 84.6% legitimate customers!

## 2. Intuition First
Conditional probability shrinks your universe of possibilities. When an event is rare (1% fraud), even a tiny 5% false alarm rate across the huge 99% pool of innocent transactions generates far more false alarms than true catches.

## 3. Formal Definitions & Derivation
- **Conditional Probability:** $P(A \mid B) = \frac{P(A \cap B)}{P(B)}$ for $P(B) > 0$.
- **Independence:** $A$ and $B$ are independent iff $P(A \cap B) = P(A)P(B)$, equivalently $P(A \mid B) = P(A)$.
- **Bayes' Theorem (derived from $P(A\cap B) = P(B\mid A)P(A) = P(A\mid B)P(B)$):**
  $$P(A \mid B) = \frac{P(B \mid A)\,P(A)}{P(B)} = \frac{P(B \mid A)\,P(A)}{P(B \mid A)P(A) + P(B \mid A^c)P(A^c)}$$

## 4. Worked Example (Natural Frequency Tree — Verified)
Imagine `10,000` BazaarPulse orders:
- **True Fraud (1%):** `100` orders → Model flags 90% = **90 True Positives** (`10` missed).
- **Legitimate (99%):** `9,900` orders → Model falsely flags 5% = **495 False Positives** (`9,405` cleared).
- **Total Flagged:** $90 + 495 = 585$ orders.
- **Posterior Precision:** $P(\text{Fraud} \mid \text{Flag}) = \frac{90}{585} = \mathbf{15.38\%}$.

## 5. Real-World Usage, Trade-Offs & Boundaries
- **Where used:** Fraud screening, churn-risk triage, medical diagnostics, spam filtering, and Bayesian A/B testing.
- **Operational Action:** Instead of auto-canceling flagged orders at 15.4% precision, route flagged orders to a **low-friction OTP/3DS step-up verification** rather than a hard block.

## 6. Common Mistakes & Misconception Checks
- **Mistake 1 (Transposed Conditional):** Confusing $P(\text{Flag} \mid \text{Fraud}) = 90\%$ with $P(\text{Fraud} \mid \text{Flag}) = 15.4\%$.
- **Mistake 2:** Treating mutually exclusive events as independent (mutually exclusive events with positive probability are *maximally dependent*: if $A$ occurs, $P(B\mid A) = 0$).

## 7. Analogy & Its Limits
- **Analogy:** Searching for 10 needles in a haystack of 1,000 pieces of straw with a metal detector that beeps on 90% of needles and 5% of straw — most beeps are still straw!
- **Limit:** Sequential Bayes updates assume tests are conditionally independent given the true state; two correlated fraud rules do not multiply evidence independently.

## 8. Visual Specification
```mermaid
flowchart TD
  ALL["10,000 Orders"] --> F["100 Fraud (1%)"]
  ALL --> L["9,900 Legit (99%)"]
  F --> TP["90 Flagged (TP)"]
  F --> FN["10 Cleared (FN)"]
  L --> FP["495 Flagged (FP)"]
  L --> TN["9,405 Cleared (TN)"]
  TP --> POST["Precision = 90 / (90 + 495) = 15.38%"]
  FP --> POST
```
*Alt text:* Natural-frequency tree of 10,000 orders demonstrating how 1% base rate yields 90 true positives vs 495 false positives (15.38% posterior precision).

## 9. Practice Questions & Complete Solutions
1. **Q1:** If fraud prevalence rises to `5%` during a flash sale (same 90% sensitivity, 5% FPR), what is the new $P(\text{Fraud} \mid \text{Flag})$?
   - **Solution:** $\frac{0.05 \times 0.90}{0.05 \times 0.90 + 0.95 \times 0.05} = \frac{0.045}{0.045 + 0.0475} = \frac{0.045}{0.0925} \approx \mathbf{48.65\%}$.
2. **Q2:** Are two events $A$ and $B$ with $P(A)=0.4$, $P(B)=0.5$, and $P(A \cap B)=0.15$ independent?
   - **Solution:** No; independence requires $P(A)P(B) = 0.20 \neq 0.15$.

## 10. Revision Summary & References
- Never interpret a classifier's recall without the base rate; convert conditional probabilities into natural frequencies out of 10,000 to prevent errors.
- **References:** `SRC-009` (OpenIntro Statistics), `SRC-008` (NIST/SEMATECH).
