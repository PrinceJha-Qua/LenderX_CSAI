# LenderX — Open Innovation Hackathon Submission Package

**Hackathon:** Open Innovation Hackathon  
**Repository:** `LenderX_OIH`  
**Language Standard:** ASD-STE100 (Simplified Technical English)

---

## 1. Project Title

**LenderX: Lower-Cost Business Loans Powered by Global USDC Pools**

*Subtitle:* LenderX connects savers in low-interest countries to small businesses in high-interest countries. We use document OCR, rule-based math scoring, and low-fee USDC transfers to fund small shops in under one second.

---

## 2. Project Story (Copy-Paste Ready for Devpost)

### How We Build Growth in the World
Over 400 million small businesses around the world run on cash and mobile money. These shops bake bread, mill grain, pump farm water, and supply local food markets. They make money every day and pay their suppliers on time.

Yet banks turn them down because they do not have formal tax audits, land titles, or credit bureau scores. When a baker in Nairobi needs $250 to buy bulk flour, local banks reject her. Informal moneylenders charge 28% to 60% interest or more. High loan costs eat her profits and stop her shop from growing.

At the same time, millions of people in the US and Europe keep savings in banks that pay 1% to 4% interest. They want fair returns and want their money to build useful things.

**LenderX connects these two worlds.** Savers in low-interest regions pool digital dollars (**USDC**) together. Our platform checks mobile money receipts and supplier bills from small shops in high-interest countries. When a shop passes our math check, the pool sends USDC across borders in seconds for pennies.

- **Small shops grow faster:** Shops keep their profits, buy supplies in bulk, hire more staff, and lower food prices for their communities.
- **Savers earn fair returns:** Pool members earn an 8.4% target yearly return backed by tested business cash flow and a safety reserve fund.
- **Money moves without waste:** Replacing slow, costly bank wires with USDC lets even a $50 starter loan work cleanly.

---

### What Our Innovations Are

#### 1. AI Reads Documents, Strict Math Makes Decisions
Many AI finance tools let a language model decide who gets money. Language models can guess wrong numbers or accept unsafe prompts.

LenderX separates reading from deciding:
- **AI only reads:** AWS Textract reads text and tables from mobile money PDFs and paper supplier receipts. Amazon Bedrock pulls key numbers (monthly sales, daily changes, supplier costs) into strict Zod data schemas. AI never approves loans and never edits account balances.
- **Math makes every decision:** A pure TypeScript scoring engine calculates the loan score (`S_risk` from 0 to 100). A shop passes only when its score is 60 or higher, its request fits its loan level, and it holds zero unpaid loans.

#### 2. Cross-Border USDC Interest-Rate Bridge
Traditional bank wire transfers cost up to 7% and take 3 to 5 days. High wire fees make a $50 or $250 cross-border loan impossible. By pooling **USDC** (digital dollars pegged 1:1 to USD), savers in the US and Europe fund working capital in Kenya or Rwanda in seconds at near-zero transfer cost.

#### 3. Seven-Level Loan Limit Ladder (Zero Property Deposit)
New borrowers do not pledge houses or land. They start at **Level 1 ($50.00)** after verifying their ID and one shop receipt. Every loan they pay back on time moves their account up one level:
- Level 1: $50.00 -> Level 2: $150.00 -> Level 3: $350.00 -> Level 4: $750.00 -> Level 5: $1,500.00 -> Level 6: $3,000.00 -> Level 7: $5,000.00.
- If a borrower misses a payment by more than 15 days, their account drops 2 levels. This rule aligns borrower rewards with on-time repayment.

#### 4. All-or-Nothing Database Locks and Exact Cent Math
Financial ledgers cannot tolerate rounding errors or race conditions:
- **Exact cent arithmetic:** Every balance, loan fee, and repayment uses whole integer cents. Zero floating-point math exists in our ledger.
- **One active loan rule (`INV-S1`):** A borrower cannot open a second loan while an active balance exists.
- **Atomic funding locks (`INV-S2`):** DynamoDB `TransactWriteItems` locks the loan state and updates the pool balance in one safe step so two investors cannot fund the same loan twice.

#### 5. 50,000-Scenario Economic Stress Simulator
Behind the web app runs a Python quantitative risk package (`quantitative_engine`). It models how borrowers move across the 7 loan levels with Markov Chains, checks structural default thresholds, and runs **50,000 Copula Monte Carlo downturn tests** (`Z = -2.0`) to size our safety backup fund.

---

### How It Works
1. **Pool USDC:** Investors in low-interest regions add USDC to a shared lending pool (`GET /lender/LEND-123`).
2. **Upload Sales Proof:** A business owner uploads an M-Pesa statement or supplier invoice (`/wizard`).
3. **Read and Score:** AWS Textract and Amazon Bedrock parse sales speed and profit margins. The TypeScript engine scores the request in ~420 ms.
4. **Fund with USDC:** Approved loans appear in the Investor Pool (`/lender`). One click executes an atomic funding commit (`POST /loans/fund`).
5. **Repay and Level Up:** When the business pays back the balance (`POST /loans/repay`), the system updates the ledger and unlocks the next loan limit level automatically (`/borrower`).

---

### How We Built It
- **Frontend:** React 19, Vite, Tailwind CSS v4 (`Plus Jakarta Sans` + `JetBrains Mono`), ASD-STE100 plain-language UI.
- **Backend Services:** TypeScript on Node.js (`CreateLoanService`, `UnderwriteLoanService`, `FundLoanService`, `RepayLoanService`), strict Zod validation, Clean Architecture domain isolation.
- **Cloud Architecture (AWS CDK v2):** API Gateway, AWS Lambda, Amazon DynamoDB (Single-Table ACID), AWS Textract, Amazon Bedrock, Amazon S3, AWS Step Functions.
- **Quantitative Stress Suite:** Python 3, NumPy, SciPy (`quantitative_engine`).

---

### Challenges We Solved
1. **Removing AI Guesswork in Underwriting:** Confined generative AI strictly behind Zod schemas so deterministic math holds 100% control over credit approvals.
2. **Preventing Double-Funding Race Conditions:** Used atomic transaction commits (`TransactWriteItems` in DynamoDB and atomic lock verification in the local server) plus UUID `idempotencyKey` validation.
3. **Making Small Loans Profitable:** Replaced $100 manual bank file reviews and costly international bank wires with sub-second serverless scoring and low-fee USDC rails.

---

### What We Are Proud Of
- **45 Passing Unit Tests Across 12 Suites:** Full test coverage of loan state transitions, credit limit calculations, invariant locks, and scoring math.
- **Live Local Backend & Realistic Demo Assets:** Connected the frontend to a live TypeScript API server (`localhost:4000`) running real domain services, plus realistic M-Pesa PDF, CSV, and supplier invoice JPG test files (`demo_docs/`).
- **Clear, Plain-English Design:** Eliminated complex banking jargon using ASD-STE100 so every user and judge can understand the platform in seconds.

---

### What Is Next
- Connect direct M-Pesa Daraja and MTN Mobile Money webhooks for automatic daily sales syncing.
- Deploy programmable on-chain USDC smart-contract pools for verifiable pool shares.
- Add satellite rainfall checks to pause repayment timers automatically during severe crop droughts.

---

## 3. Three-Minute Demo Video Script

| Time | Page | What to Show and Say |
|---|---|---|
| **0:00 - 0:45** | **Home** (`http://localhost:5173/`) | Show the headline and the cross-border USDC bridge section.<br>*"Small shops in growing markets pay 28% to 60% loan interest because banks reject their paper receipts. Meanwhile, savers in the US and Europe earn low bank interest. LenderX pools USDC from low-rate regions and sends loans to checked businesses for pennies."*<br>Drag the **Test Sales Changes** slider in the interactive workbench to show the math score change live, then click **Test Full Payment (250.00 USDC)** to show Level 4 unlock. |
| **0:45 - 1:30** | **Try Loan Demo** (`/wizard`) | Enter `$350` for shop stock. On Step 2, upload `kibera_bakery_mpesa_statement.pdf` (from `demo_docs/`). Click **Start Score Check**.<br>*"Watch the live trace: AI reads the M-Pesa statement into clean numbers, and our TypeScript math engine verifies the rules and calculates the score without letting AI guess loan limits."* |
| **1:30 - 2:10** | **For Businesses** (`/borrower`) | Show Amina M.'s Level 3 account (`$120.00` owed, `$350.00` limit). Try clicking **Ask for $250.00** first to prove the local backend enforces the **1 active loan rule** (`409 Conflict`). Next, click **Pay Full Balance ($120.00)**.<br>*"Payment completes safely, her past loans table updates, and her account moves up to Level 4 ($750 limit) with zero property deposit."* |
| **2:10 - 2:35** | **For Investors** (`/lender`) | Switch to the Investor Pool (`US-EU-USDC-01`). Click **Fund $250** on a verified shop.<br>*"USDC commits in one atomic step, updating total lent capital immediately."* |
| **2:35 - 3:00** | **Stress Test** (Terminal) | Run `python3 -m quantitative_engine.run_full_simulation` and `npm run test:unit`.<br>*"45 domain unit tests pass, and 50,000 simulated recession scenarios size our safety backup fund. LenderX brings clear math and global capital together to grow small businesses."* |

---

## 4. Team Information
- **Feanor & Team LenderX** — System Architecture, TypeScript Domain Services, AWS CDK Infrastructure, React UI, Quantitative Simulation Suite.
