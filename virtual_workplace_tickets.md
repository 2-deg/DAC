# Virtual Analyst Workplace — Tickets, Stakeholder Emails & Case Studies (V13)

Practice realistic day-in-the-life BazaarPulse Commerce tickets with ambiguous briefs, conflicting numbers, and executive deadlines.

## Ticket DAU-101: Urgent 6 PM Investor Call — "What Is Our Churn Rate?"
- **From:** Tara Kapoor (VP Growth) via Slack (`4:45 PM IST`)
- **Message:** *"Mira, investor call in 1 hour. Need Q3 churn rate ASAP. Also Finance says revenue is ₹10.85k on the pilot sheet while Ops dashboard says ₹13.8k — why?"*
- **Expected Analyst Moves:**
  1. Surface the 3 competing churn definitions (`Pass Contractual`, `90-Day Buyer Inactivity`, `GMV Revenue Churn`) and deliver the standard investor definition first with explicit numerator/denominator footnotes.
  2. Reconcile the ₹10.85k vs ₹13.8k gap immediately: Ops forgot to filter `status = 'Delivered'` (included `Cancelled` order `BP-1004`!) or applied unweighted discounts.

## Ticket DAU-102: "Shut Down Express Fleet?" (Simpson's Paradox Escalation)
- **From:** Operations Director via Email
- **Message:** *"Express Fleet is only 67.0% on-time vs Standard 78.3%. Please confirm we should kill Express tomorrow."*
- **Expected Analyst Moves:** Stratify by Weather (`Clear` vs `Heavy Rain`), demonstrate Express beats Standard by `+5 pp` in *both* strata, explain dispatcher rain-routing confounding, and recommend keeping Express while fixing monsoon rider capacity.

## Ticket DAU-103: Security Escalation — External AI Tool Request
- **From:** Marketing Manager via Slack
- **Message:** *"Hey, can you upload `customers_raw_pii.csv` (with phone numbers & addresses) into that free online AI chart generator so we get a quick slide?"*
- **Expected Analyst Moves:** Decline uploading PII politely and firmly (citing DPDP/GDPR and company privacy policy), offer to run the exact chart locally in Python/BI using anonymized city aggregates within 15 minutes.
