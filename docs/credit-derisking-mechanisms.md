# LenderX Credit De-Risking & Insurance Integration Specifications

This document outlines the architectural specifications, mathematical formulations, and serverless AWS integration patterns for three foundational credit de-risking mechanisms on the LenderX platform:
1. **Parametric Weather and Drought Index Insurance** (Climate shock protection)
2. **Embedded Micro-Insurance: Credit Life & Merchant Casualty** (Health and asset peril protection)
3. **First-Loss Default Guarantees (FLDG)** (Catalytic credit enhancement for institutional senior tranches)

---

## 1. Parametric Weather & Drought Index Insurance

### 1.1 Overview & Industry Precedents
In emerging markets, smallholder agricultural borrowers (harvesting maize, sorghum, millet, tea, coffee) are uniquely vulnerable to climate extremes. Traditional indemnity insurance requires claims adjusters to inspect fields—a process costing $50-$100 per inspection on loans averaging $150, taking months to resolve.

Parametric insurance models (implemented by partners such as **Pula Advisors**, **ACRE Africa**, **Munich Re**, and **Swiss Re**) index agricultural yield loss to independent, tamper-proof satellite earth observation metrics.

### 1.2 Satellite Triggers & Phenological Windowing
- **Precipitation Indices**: CHIRPS (Climate Hazards Group InfraRed Precipitation with Station data) providing 0.05° (~5.3 km) resolution daily precipitation.
- **Soil Moisture**: NASA SMAP (Soil Moisture Active Passive) measuring topsoil volumetric water content ($0-5\text{ cm}$).
- **Vegetation Vigor**: Normalized Difference Vegetation Index (NDVI) from Sentinel-2 / MODIS.

The loan duration is decomposed into phenological biological stages:
1. **Germination & Establishment (Days 1–25)**: Dry spell > 12 days triggers re-sowing compensation (25% sum insured).
2. **Vegetative Canopy (Days 26–55)**: Rainfall < 15th percentile of 20-year rolling mean triggers 20% compensation.
3. **Flowering / Tasseling (Days 56–85)**: Critical pollination phase; water deficit here causes 60–80% yield reduction. Up to 45% sum insured triggered.
4. **Maturation & Grain Filling (Days 86–110)**: Excess moisture / terminal drought (10% sum insured).

### 1.3 Tripartite Direct-to-Loan Payout Formulation
LenderX operates as the Master Policyholder and Primary Loss Payee:

$$P(I) = \min\left(1.0, \max\left(0, \frac{I_{\text{strike}} - I}{I_{\text{strike}} - I_{\text{exit}}}\right)\right) \times \text{SumInsured}$$

When satellite oracles report $I < I_{\text{strike}}$:
- The payout is credited directly against `Loan.remainingBalance`.
- If $\text{Payout} \ge \text{remainingBalance}$, the loan status transitions to `COMPLETED` and excess proceeds are disbursed via mobile money (M-Pesa B2C) to the farmer for household subsistence.
- The borrower's Credit Ladder tier is protected and advances normally.

---

## 2. Embedded Micro-Insurance: Credit Life & Casualty

### 2.1 Credit Life Insurance (Death & Total Permanent Disability)
- **Problem**: In family-run micro-enterprises, borrower death terminates income. Creditors attempting asset seizure cause severe community friction and brand degradation.
- **Solution**: Embedded rider (0.8%–1.2% flat premium capitalized into origination).
- **Benefits**:
  1. 100% discharge of outstanding balance (`remainingBalance -> 0`).
  2. $150–$300 immediate bereavement cash grant paid to designated next-of-kin.

### 2.2 Merchant Inventory Casualty (Fire & Flood Peril)
- **Problem**: Urban micro-retailers in open-air markets (e.g. Gikomba Market, Nairobi) regularly suffer catastrophic electrical market fires or seasonal flash floods.
- **Solution**: Invoiced inventory replacement rider (1.5%–2.0% fee) covering up to loan value.

### 2.3 Automated Document Verification Pipeline (Textract + Bedrock)
1. **Submission**: Claimant submits photo of death certificate or municipal fire report via WhatsApp bot / Web portal to S3 bucket `LenderXClaims`.
2. **OCR**: AWS Textract parses raw text, key-values, and official stamps.
3. **AI Verification**: Amazon Bedrock Converse API validates:
   - Deceased / merchant identity vs. KYC record on file.
   - Incident timestamp falls within active loan term ($t_{\text{disbursed}} \le t_{\text{incident}} \le t_{\text{due}}$).
   - Authenticity confidence score ($S_{\text{conf}} \ge 0.90$).
4. **Settlement**: Programmatic settlement webhook triggers single-table DynamoDB transaction retiring debt.

---

## 3. First-Loss Default Guarantees (FLDG)

### 3.1 Financial Architecture & Tranche Waterfall
To unlock institutional senior capital (which requires investment-grade loss profiles), catalytic capital providers (USAID, FMO, Gates Foundation) provide a 5%–10% subordinated reserve buffer:

```
┌─────────────────────────────────────────────────────────────┐
│ SENIOR TRANCHE (Institutional Lenders: 90% - 95%)          │
│ • Fixed 10% target IRR; zero loss up to guarantee threshold │
├─────────────────────────────────────────────────────────────┤
│ FIRST-LOSS TRANCHE (FLDG Pool: 5% - 10%)                    │
│ • Absorbs initial defaults dollar-for-dollar                │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 Moral Hazard Guardrails & Subrogation
1. **Borrower Anonymity**: The borrower is unaware of the FLDG backing.
2. **Credit Ladder Demotion**: On default, the Step Functions watchdog triggers an FLDG drawdown to make the senior lender whole, but the borrower is still demoted on the Credit Ladder ($\max(\text{Level} - 2, 1)$) and marked `DEFAULTED`.
3. **Subrogation**: Any late collections or recovery actions flow directly back to replenish the FLDG pool reserve.

---

## 4. DynamoDB Single-Table Schema Additions

```
PK                     SK                      Attributes
─────────────────────────────────────────────────────────────────────────────────────────────
LOAN#<loanId>          META                    status, amount, remainingBalance, ...
LOAN#<loanId>          INSURANCE#PARAMETRIC    policyId, underwriter, strikeMm, exitMm, status
LOAN#<loanId>          INSURANCE#CREDIT_LIFE   policyId, nokName, nokPhone, nokBenefitCents
LOAN#<loanId>          CLAIM#<claimId>         claimType, status, evidenceS3Key, aiConfidence
FLDG#<poolId>          META                    poolName, guarantorId, initialCents, availableCents
IDEMPOTENCY#<uuid>     META                    ttl
```
