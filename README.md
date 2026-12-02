# Founder Pre-Cana

A web version of the **Founder Pre-Cana™ 30-Minute Compatibility Assessment**: 60 statements in 12 weighted domains that help prospective startup cofounders find mismatched expectations before they commit to building together. It's named after Pre-Cana, the preparation process engaged couples complete before marriage.

## How it works

1. **Each founder answers separately.** They rate 60 statements on a 1–5 agreement scale, one domain at a time. Progress saves in the browser automatically.
2. **Founders swap codes.** Finishing gives you a short response code and an invite link. The code holds only your first name and your 60 answers. If your cofounder opens the invite link, your answers stay hidden until they finish their own assessment.
3. **Founders read the results together.** The report shows:
   - overall weighted compatibility and its score band
   - how many items need priority discussion
   - alignment by domain
   - the three domains to discuss first
   - every statement, grouped by review status, with both answers shown on the scale
   - suggested next steps

   You can print the report, save it as a PDF, download it as a CSV, or share it by link.

No server, no accounts, no data collection. Everything runs in the browser.

## Scoring (same as the workbook)

| Rule | Formula |
| --- | --- |
| Item compatibility | `max(0, 1 − 0.25 × \|A − B\|)` → 100 / 75 / 50 / 25 / 0% |
| Overall | Σ(item compatibility × domain weight) ÷ Σ(domain weight) |
| Domain | mean item compatibility within the domain |
| Priority discussion | critical item with a gap of 2 or more points |
| Discuss difference / Review nuance / Aligned | gap of 2 or more / gap of 1 / gap of 0 |
| Bands | 85–100% strong alignment · 70–84% meaningful differences · below 70% substantial misalignment |

`tests/workbook-fixtures.json` holds results computed by the original Excel workbook, and `npm test` checks the app against them.

One fix compared with the workbook: its "Largest response difference" cell (`=MAX(E12:E71)`) reads Founder B's highest answer, not the largest gap between the two founders. The app reports the real gap.

## Run locally

```bash
npm start        # serves on http://localhost:8000
npm test         # scoring + response-code tests
```

It's a static site (`index.html`, `styles.css`, `app.js`, `scoring.js`, `questions.js`), so you can host it anywhere, for example on GitHub Pages.

## Files

- `questions.js`: the 60 items (ID, domain, statement, weight, critical flag, construct tag), generated from the workbook's Data Dictionary sheet. Don't reorder the items, because response codes depend on their order.
- `scoring.js`: compatibility math and response-code encoding/decoding.
- `app.js`: the single-page interface.

*This is a developmental screening instrument, not a validated psychometric test or a pass/fail decision tool.*
