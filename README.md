# superbill-npi-cli

> **Try it Free in Your Browser (100% Local, Zero Upload):** Generate insurance-ready out-of-network superbill PDFs (CPT, ICD-10, CMS POS, NPI Luhn check) with **zero PHI ever leaving your device** — a privacy-first alternative to SimplePractice & TherapyNotes superbills. Launch **[SuperbillLocal (`https://superbill.hanzilla.co`)](https://superbill.hanzilla.co)** · [SuperbillLocal vs SimplePractice](https://superbill.hanzilla.co/vs/simplepractice)

> **Need Excel/PDF workpapers for your team?** This CLI is **100% free & MIT-licensed forever**.
> For teammates wanting browser-local Excel/PDF exports (0 bytes uploaded): **[SuperbillLocal Free Demo](https://superbill.hanzilla.co)** · **[Free 7-Day Firm Trial (No Card)](https://superbill.hanzilla.co/?trial=1)** · **[One-Time Pack ($19, 30 exports, No Subscription)](https://buy.stripe.com/dRm8wRc6leaNbLu8OvgQE04)** · **[Firm Annual Unlimited ($199/yr, Stripe PDF Invoice)](https://buy.stripe.com/bJebJ3eetgiV02M2q7gQE05)** · Use code **`FIRM20`** at checkout for **20% off**.

A zero-dependency, 100% offline Node.js CLI & ESM library (`superbill-npi`) for private-practice clinicians (therapists, psychologists, PT, OT, SLP) and healthcare billing engineers to:

1. **Validate CMS NPI-1 & NPI-2 numbers** using the official ISO 7812-1 Luhn checksum algorithm with the `80840` health-industry prefix.
2. **Look up common Behavioral Health, Physical Therapy (PT), Occupational Therapy (OT), and Speech-Language Pathology (SLP) CPT codes, CMS Place of Service (POS) codes, and telehealth modifiers** completely offline.
3. **De-identify billing/session CSV exports under HIPAA Safe Harbor (45 CFR §164.514(b)(2))** — stripping patient names, DOBs, member IDs, SSNs, addresses, phones, and emails and mapping repeat visits to anonymous `CLIENT-001` IDs for safe bookkeeping.

## Zero-PHI Local Processing Architecture

- **Zero network calls, zero telemetry, zero external npm dependencies** — pure Node.js (`>= 18.0.0`) standard library (`node:fs`, `node:path`) only.
- All NPI validation, CPT/POS lookups, and CSV de-identification run strictly in local memory on your machine.
- The de-identifier never writes or prints a patient re-identification crosswalk unless you explicitly pass `--map-out <local-path>`.

> **Compliance note:** Safe Harbor de-identification removes direct identifiers per 45 CFR §164.514(b)(2) (including generalizing service dates to year by default via `--date-policy year`). Always verify custom free-text columns before sharing files with external bookkeepers or accountants.

## Quick Usage

```bash
# 1. Validate one or more CMS NPI numbers (exits 0 if all valid, 2 if any invalid)
node bin/cli.mjs npi 1234567893 1245319599 1234567890

# 2. Compute the CMS Luhn check digit for a 9-digit base
node bin/cli.mjs npi-checkdigit 123456789

# 3. Offline CPT lookup (by code, keyword, or specialty: bh | pt | ot | slp)
node bin/cli.mjs cpt 90837
node bin/cli.mjs cpt --specialty pt
node bin/cli.mjs cpt evaluation --specialty ot

# 4. Offline CMS Place of Service (POS) & common modifiers lookup
node bin/cli.mjs pos telehealth
node bin/cli.mjs pos 10
node bin/cli.mjs modifiers

# 5. HIPAA Safe Harbor CSV de-identification for bookkeeping
node bin/cli.mjs deidentify samples/practice_sessions_phi.csv -o out/bookkeeping_clean.csv --summary-json out/deid_audit.json

# Optional: retain YYYY-MM service month for internal monthly P&L (non-Safe-Harbor)
node bin/cli.mjs deidentify samples/practice_sessions_phi.csv --date-policy month
```

### Sample Output (`deidentify`)

Input (`samples/practice_sessions_phi.csv`, synthetic data) contains `patient_name`, `dob`, `member_id`, `street_address`, `phone`, `email`, and inline PHI inside `notes`.

Output (`node bin/cli.mjs deidentify samples/practice_sessions_phi.csv`):

```csv
client_id,service_date,provider_npi,cpt_code,pos_code,modifier,units,fee_usd,paid_usd,notes
CLIENT-001,2026,1234567893,90837,10,95,1,185.00,185.00,Telehealth psychotherapy session; call [REDACTED_PHONE] for follow-up
CLIENT-001,2026,1234567893,90837,10,95,1,185.00,185.00,Routine weekly check-in
CLIENT-002,2026,1245319599,97110,11,GP,3,135.00,135.00,Knee rehab 45 min; [REDACTED_DOB] confirmed
CLIENT-003,2026,1245319599,92507,11,GN,1,150.00,150.00,Individual speech therapy session; receipt sent to [REDACTED_EMAIL]
```

## CMS NPI Checksum Algorithm (`80840` Prefix)

Per the CMS NPI Standard (ISO 7812-1):
1. Verify the NPI is 10 numeric digits starting with `1` or `2` (NPIs are intelligence-free: the leading digit does not encode individual NPI-1 vs organization NPI-2).
2. Prepend the constant prefix `80840` (`80` = health applications, `840` = US ISO 3166 numeric code) to the first 9 digits, producing a 14-digit payload.
3. Apply the Luhn mod-10 algorithm from right to left (doubling digits at positions 1, 3, 5, … from the right, subtracting 9 when `> 9`).
4. The 10th check digit is `(10 - (sum % 10)) % 10`. Example: `123456789` → `80840123456789` → Luhn sum `67` → check digit `3` → `1234567893`.

## Programmatic Library API

```js
import {
  validateNpi,
  validateNpiBatch,
  computeNpiCheckDigit,
  lookupCpt,
  lookupPos,
  deidentifyCsv,
} from './src/index.mjs';

console.log(validateNpi('1234567893')); // { valid: true, checkDigitExpected: 3, ... }
console.log(lookupCpt('90837'));        // Psychotherapy, 60 minutes with patient
console.log(lookupPos('10'));           // Telehealth Provided in Patient's Home

const result = deidentifyCsv(rawCsvString, {
  idPrefix: 'CLIENT',
  mode: 'drop',        // 'drop' | 'mask'
  datePolicy: 'year',  // 'year' | 'month' | 'keep'
});
console.log(result.summary);
```

## Running Tests

```bash
npm test
# or
node --test
```

## License

MIT — see [LICENSE](LICENSE).
