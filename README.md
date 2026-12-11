# Pakistan Tax, Gas & Utility Calculation Formulas (2026–2027)

Open reference documentation and deterministic TypeScript calculation engines for Pakistan statutory consumer calculations—verified against **FBR Finance Act 2026**, **NEPRA S.R.O. 279(I)/2026**, **OGRA Domestic Gas Tariffs**, **PTA DIRBS**, and **Ministry of Poverty Alleviation Zakat Nisab** schedules.

All formulas below power the free, privacy-first client-side web calculators at **[KitVela.com](https://kitvela.com)**.

---

## Live Interactive Calculators

| Calculator | Statutory Authority | Live Tool | Free Embed Widget |
| :--- | :--- | :--- | :--- |
| **Pakistan Salary Tax Calculator (2026–27)** | FBR Finance Act 2026 (8 slabs, 0% surcharge) | [Open Calculator](https://kitvela.com/tools/salary-tax-calculator-pakistan) | [Embed](https://kitvela.com/widgets) |
| **Pakistan Electricity Bill Calculator** | NEPRA S.R.O. 279(I)/2026 (11 DISCOs, Protected/Unprotected) | [Open Calculator](https://kitvela.com/tools/electricity-bill-calculator) | [Embed](https://kitvela.com/widgets) |
| **Pakistan Winter Gas Bill Calculator** | OGRA SNGPL & SSGC Domestic Slabs + 18% GST | [Open Calculator](https://kitvela.com/tools/gas-bill-calculator-pakistan) | [Embed](https://kitvela.com/widgets) |
| **Property Transfer Tax Calculator (236K & 236C)** | FBR 2026–27 + Punjab, Sindh & Islamabad Stamp Duty/CVT | [Open Calculator](https://kitvela.com/tools/property-transfer-tax-calculator-pakistan) | [Embed](https://kitvela.com/widgets) |
| **Zakat Calculator (Gold & Silver Nisab)** | 52.5 Tola Silver (612.36g) / 7.5 Tola Gold (87.48g) | [Open Calculator](https://kitvela.com/tools/zakat-calculator) | [Embed](https://kitvela.com/widgets) |
| **Marla, Kanal & Sq Ft Converter** | 225 (DHA/Bahria), 250 (CDA), 272.25 (Revenue) sq ft | [Open Calculator](https://kitvela.com/tools/marla-converter) | [Embed](https://kitvela.com/widgets) |
| **PTA Mobile Tax Calculator (DIRBS)** | FBR / PTA Passport & CNIC Valuation Brackets | [Open Calculator](https://kitvela.com/tools/pta-mobile-tax-calculator) | [Embed](https://kitvela.com/widgets) |
| **Solar System Size & Payback Calculator** | NEPRA Net Metering & 585W Panel Sizing | [Open Calculator](https://kitvela.com/tools/solar-system-calculator) | [Embed](https://kitvela.com/widgets) |

---

## Key Statutory Formulas Included

### 1. FBR Salaried Income Tax (Tax Year 2026–2027)
- Up to `Rs 600,000/yr`: **0%**
- `Rs 600,001 – 1,200,000`: **1%** of excess over Rs 600,000
- `Rs 1,200,001 – 2,200,000`: **Rs 6,000 + 11%** of excess over Rs 1.2M
- `Rs 2,200,001 – 3,200,000`: **Rs 116,000 + 20%** of excess over Rs 2.2M
- `Rs 3,200,001 – 4,100,000`: **Rs 316,000 + 25%** of excess over Rs 3.2M
- `Rs 4,100,001 – 5,600,000`: **Rs 541,000 + 29%** of excess over Rs 4.1M
- `Rs 5,600,001 – 7,000,000`: **Rs 976,000 + 32%** of excess over Rs 5.6M
- Above `Rs 7,000,000`: **Rs 1,424,000 + 35%** of excess over Rs 7.0M (high-earner surcharge abolished for salaried individuals in FY 2026–27)

Read the full walkthrough: [How to Reduce Salary Tax Legally in Pakistan](https://kitvela.com/guides/how-to-reduce-salary-tax-pakistan-guide)

### 2. OGRA Domestic Gas Billing (SNGPL & SSGC)
- **Energy conversion:** `MMBTU = hm³ × 3.5315 × (GCV / 1000)`
- **Protected eligibility:** Nov–Feb average consumption `<= 0.90 hm³/month` (Fixed charge: `Rs 600/month`, slabs Rs 200–350/MMBTU).
- **Non-Protected fixed charges:** `Rs 1,500/month` (`<= 1.50 hm³`), `Rs 3,000/month` (`> 1.50 hm³`).
- **One-preceding-slab benefit:** Applies up to `4.00 hm³`; withdrawn above `4.00 hm³` (100% billed at Rs 4,200/MMBTU).
- **Taxes:** `18% GST` on `(Gas Cost + Fixed Charge + Rs 40 Meter Rent)`.

See implementation: [`src/gas.ts`](./src/gas.ts)

### 3. FBR Property Transfer Taxes (Sections 236K & 236C)
- **Section 236K (Buyer):** `1.25%` Active ATL Filer / Overseas NICOP (`< 183` days) | `4.5% / 5.5% / 6.5%` Late Filer | `10.5% / 14.5% / 18.5%` Non-Filer.
- **Section 236C (Seller):** `2.75%` Active ATL Filer / Overseas NICOP | `7.5% / 8.5% / 9.5%` Late Filer | `11.5%` Non-Filer.
- **Provincial Buyer Duties:** Punjab (`1%` Stamp + `1%` TIP + Rs 1,000 + `0.1%` PLRA > Rs 3M), Sindh (`2%` Stamp + `2%` CVT + `1%` Local + `0.5%` Reg), Islamabad ICT (`1%` Stamp + `2%` CVT + `1%` ICT Reg).

See implementation: [`src/property-tax.ts`](./src/property-tax.ts)

---

## In-Depth Statutory Guides
- [Pakistan Salary Income Tax Guide (FY 2026–27)](https://kitvela.com/guides/income-tax-salary-pakistan-guide)
- [How to Read Your Pakistan Electricity Bill (LESCO / K-Electric / IESCO)](https://kitvela.com/guides/how-to-read-pakistan-electricity-bill-guide)
- [Zakat on Gold, Savings & Business Stock Examples](https://kitvela.com/guides/zakat-gold-savings-business-stock-examples-guide)
- [Marla vs Kanal in Lahore, Karachi & Islamabad](https://kitvela.com/guides/marla-vs-kanal-lahore-karachi-islamabad-guide)
- [RSS Feed (All 24 Guides)](https://kitvela.com/rss.xml)

## Free Embeddable Widgets
Bloggers, real estate portals, and solar EPC sites can embed any of our 18 ad-free interactive calculators directly with a single `<iframe>` snippet from **[kitvela.com/widgets](https://kitvela.com/widgets)**.

## License
MIT License — free for reference, auditing, and educational use.
