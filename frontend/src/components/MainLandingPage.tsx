import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export default function MainLandingPage() {
  // Interactive workbench state for the real product use case
  const [inflowVariance, setInflowVariance] = useState(0);
  const [isRepaid, setIsRepaid] = useState(false);

  // Deterministic calculation based on the formula:
  // S_risk = 0.35 * S_turnover + 0.25 * S_margin + 0.20 * S_repayment + 0.20 * S_invariants
  const baseTurnover = 94;
  const currentTurnover = Math.max(50, Math.min(100, Math.round(baseTurnover + inflowVariance * 0.4)));
  const marginScore = 90;
  const repaymentScore = isRepaid ? 100 : 95;
  const invariantScore = 100;

  const compositeScore = (
    currentTurnover * 0.35 +
    marginScore * 0.25 +
    repaymentScore * 0.20 +
    invariantScore * 0.20
  ).toFixed(1);

  const isApproved = parseFloat(compositeScore) >= 60.0;
  const activeTier = isRepaid ? 'Tier 4' : 'Tier 3';
  const creditLimit = isRepaid ? '$750.00' : '$350.00';

  return (
    <div className="w-full min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-600 selection:text-white">
      <main>
        {/* ========================================================================= */}
        {/* HERO SECTION · CLEAN, BOLD, PRODUCT-LED (NO AI SLOP)                      */}
        {/* ========================================================================= */}
        <section className="pt-16 pb-20 px-4 sm:px-6 lg:px-8 border-b border-slate-200 bg-white">
          <div className="max-w-5xl mx-auto text-center">
            {/* Headline: Confident, uniform, no one-italic-word gimmicks */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-950 tracking-tight leading-[1.12]">
              Automated working capital for unbanked merchant cash flow
            </h1>

            {/* Subtitle: Direct, factual, no hype */}
            <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed mt-5">
              LenderX evaluates mobile money transaction velocity and verified supplier invoices, issuing unsecured micro-credit in 420 milliseconds with integer-cent accuracy.
            </p>

            {/* Action Buttons: High-contrast primary CTA that stands out, no arrows */}
            <div className="flex flex-wrap items-center justify-center gap-4 mt-8 mb-16">
              <Link
                to="/wizard"
                className="bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-base px-7 py-3.5 rounded-lg shadow-sm hover:shadow transition-all"
              >
                Start Underwriting Demo
              </Link>
              <Link
                to="/manifesto"
                className="bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-medium text-base px-6 py-3.5 rounded-lg transition-all"
              >
                View Technical Specifications
              </Link>
            </div>
          </div>

          {/* ======================================================================= */}
          {/* REAL PRODUCT USE CASE: LIVE UNDERWRITING WORKBENCH (REPLACING STOCK PHOTO) */}
          {/* ======================================================================= */}
          <div className="max-w-6xl mx-auto">
            <div className="rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden">
              {/* Window Header */}
              <div className="bg-slate-900 px-4 py-3 flex items-center justify-between text-xs text-slate-400 font-mono border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-slate-700 inline-block"></span>
                    <span className="w-3 h-3 rounded-full bg-slate-700 inline-block"></span>
                    <span className="w-3 h-3 rounded-full bg-slate-700 inline-block"></span>
                  </div>
                  <span className="ml-3 text-slate-300">lenderx-underwrite-engine://B-KE-0941</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="hidden sm:inline">AWS API Gateway</span>
                  <span className="text-emerald-400">420ms Latency</span>
                  <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded">ENV: PRODUCTION</span>
                </div>
              </div>

              {/* 3-Column Interactive Workbench */}
              <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
                {/* Column 1: Ingested Merchant Telemetry (4 Cols) */}
                <div className="lg:col-span-4 p-5 sm:p-6 bg-slate-50/70 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Ingested Telemetry
                      </span>
                      <span className="text-xs font-mono bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded">
                        M-PESA C2B
                      </span>
                    </div>

                    {/* Merchant Receipt Simulator */}
                    <div className="bg-white border border-slate-200 rounded-lg p-4 font-mono text-xs shadow-2xs space-y-2">
                      <div className="font-semibold text-slate-900 border-b border-slate-100 pb-2">
                        Kibera Artisan Bakery
                      </div>
                      <div className="text-slate-600 flex justify-between">
                        <span>Till Number:</span>
                        <span className="text-slate-900">#892114</span>
                      </div>
                      <div className="text-slate-600 flex justify-between">
                        <span>90-Day Gross Volume:</span>
                        <span className="text-slate-900 font-semibold">$4,260.00</span>
                      </div>
                      <div className="text-slate-600 flex justify-between">
                        <span>Daily Transaction Mean:</span>
                        <span className="text-slate-900">38 txns / day</span>
                      </div>
                      <div className="text-slate-600 flex justify-between">
                        <span>Primary Supplier:</span>
                        <span className="text-slate-900">Nairobi Flour Mills</span>
                      </div>
                      <div className="text-slate-600 flex justify-between">
                        <span>Invoice Status:</span>
                        <span className="text-emerald-600 font-medium">Verified Paid</span>
                      </div>
                    </div>

                    {/* Interactive Stress Slider */}
                    <div className="mt-5 bg-white border border-slate-200 p-3.5 rounded-lg">
                      <div className="flex justify-between text-xs text-slate-700 font-medium mb-1.5">
                        <span>Simulate Cash-Flow Volatility:</span>
                        <span className="font-mono text-blue-600">
                          {inflowVariance >= 0 ? `+${inflowVariance}%` : `${inflowVariance}%`}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="-40"
                        max="40"
                        value={inflowVariance}
                        onChange={(e) => setInflowVariance(parseInt(e.target.value, 10))}
                        className="w-full accent-blue-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
                      />
                      <span className="text-[11px] text-slate-500 block mt-1">
                        Drag to test mathematical response under dry seasonal volume.
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-200 text-xs text-slate-500">
                    Document parsed via AWS Textract table key-value pipeline.
                  </div>
                </div>

                {/* Column 2: Deterministic Decision Engine (4 Cols) */}
                <div className="lg:col-span-4 p-5 sm:p-6 bg-white flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Risk Formulation
                      </span>
                      <span className="text-xs font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                        S_risk ≥ 60.0
                      </span>
                    </div>

                    {/* Score Breakdown */}
                    <div className="space-y-3 font-mono text-xs">
                      <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                        <div className="flex justify-between text-slate-700">
                          <span>S_turnover (35%):</span>
                          <span className="font-semibold text-slate-900">{currentTurnover} / 100</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
                          <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${currentTurnover}%` }}></div>
                        </div>
                      </div>

                      <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                        <div className="flex justify-between text-slate-700">
                          <span>S_margin (25%):</span>
                          <span className="font-semibold text-slate-900">{marginScore} / 100</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
                          <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${marginScore}%` }}></div>
                        </div>
                      </div>

                      <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                        <div className="flex justify-between text-slate-700">
                          <span>S_repayment (20%):</span>
                          <span className="font-semibold text-slate-900">{repaymentScore} / 100</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
                          <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${repaymentScore}%` }}></div>
                        </div>
                      </div>

                      <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                        <div className="flex justify-between text-slate-700">
                          <span>S_invariants (20%):</span>
                          <span className="font-semibold text-slate-900">{invariantScore} / 100</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
                          <div className="bg-emerald-600 h-1.5 rounded-full" style={{ width: `${invariantScore}%` }}></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Calculated Composite Output */}
                  <div className="pt-4 mt-4 border-t border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] text-slate-500 uppercase font-semibold block">Composite Score</span>
                      <span className="text-2xl font-bold font-mono text-slate-950">{compositeScore}</span>
                    </div>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded ${isApproved ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'}`}>
                      {isApproved ? 'APPROVED' : 'DECLINED'}
                    </span>
                  </div>
                </div>

                {/* Column 3: Atomic Commitment & Settlement (4 Cols) */}
                <div className="lg:col-span-4 p-5 sm:p-6 bg-slate-50/70 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Execution Ledger
                      </span>
                      <span className="text-xs font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                        DynamoDB
                      </span>
                    </div>

                    <div className="bg-slate-900 text-slate-200 p-4 rounded-lg font-mono text-xs space-y-2 border border-slate-800">
                      <div className="text-slate-400"># TransactWriteItems payload</div>
                      <div>
                        <span className="text-blue-400">PK:</span> "BORROWER#KE-0941"
                      </div>
                      <div>
                        <span className="text-blue-400">Facility:</span> {isRepaid ? '"SETTLED"' : '"ACTIVE"'}
                      </div>
                      <div>
                        <span className="text-blue-400">Principal:</span> {isRepaid ? '$0.00' : '$250.00'}
                      </div>
                      <div>
                        <span className="text-blue-400">Tier Standing:</span> {activeTier} ({creditLimit})
                      </div>
                      <div>
                        <span className="text-blue-400">SingleLoanInvariant:</span> {isRepaid ? 'UNLOCKED' : 'LOCKED'}
                      </div>
                    </div>

                    {/* Interactive Action within Workbench */}
                    <div className="mt-4">
                      {isRepaid ? (
                        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800">
                          <span className="font-semibold block mb-0.5">Facility Fully Settled</span>
                          Amina M. advanced to Tier 4. New credit line ($750.00) is now unencumbered.
                        </div>
                      ) : (
                        <button
                          onClick={() => setIsRepaid(true)}
                          className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs py-3 px-4 rounded-lg transition-all shadow-xs"
                        >
                          Simulate Full Repayment ($250.00)
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-200 text-xs text-slate-500">
                    Zero floating point math. All ledgers computed in 64-bit integer cents.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 2 · THE ARCHITECTURAL PIPELINE (FACTUAL, NO AI SLOP)              */}
        {/* ========================================================================= */}
        <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 border-b border-slate-200 bg-white">
          <div className="max-w-5xl mx-auto">
            <div className="mb-14">
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 tracking-tight">
                How assessment and disbursement work
              </h2>
              <p className="text-slate-600 text-base sm:text-lg mt-3 max-w-2xl">
                Language models extract and normalize unstructured paperwork, while deterministic state machines execute underwriting decisions.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="p-6 rounded-xl border border-slate-200 bg-slate-50/50">
                <span className="text-xs font-mono font-semibold text-blue-600 block mb-2">STAGE 1</span>
                <h3 className="text-lg font-semibold text-slate-950 mb-2">Document Ingestion</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Borrowers submit mobile money statements and supplier delivery notes. AWS Textract extracts raw OCR blocks, key-value tables, and transaction sequences.
                </p>
              </div>

              <div className="p-6 rounded-xl border border-slate-200 bg-slate-50/50">
                <span className="text-xs font-mono font-semibold text-blue-600 block mb-2">STAGE 2</span>
                <h3 className="text-lg font-semibold text-slate-950 mb-2">Feature Extraction</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Amazon Bedrock parses text into structured financial metrics (monthly turnover, expense ratios, revenue volatility) verified against strict Zod schemas.
                </p>
              </div>

              <div className="p-6 rounded-xl border border-slate-200 bg-slate-50/50">
                <span className="text-xs font-mono font-semibold text-blue-600 block mb-2">STAGE 3</span>
                <h3 className="text-lg font-semibold text-slate-950 mb-2">Scoring Engine</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  A TypeScript engine calculates the deterministic risk formulation. Loan requests must satisfy the S_risk ≥ 60.0 threshold and the Single Active Loan invariant.
                </p>
              </div>

              <div className="p-6 rounded-xl border border-slate-200 bg-slate-50/50">
                <span className="text-xs font-mono font-semibold text-blue-600 block mb-2">STAGE 4</span>
                <h3 className="text-lg font-semibold text-slate-950 mb-2">Atomic Settlement</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  DynamoDB TransactWriteItems commits disbursements and investor syndications in a single atomic transaction. AWS Step Functions tracks repayment schedules.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 3 · THE 7-TIER PROGRESSIVE CREDIT LADDER                           */}
        {/* ========================================================================= */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 border-b border-slate-200 bg-slate-50">
          <div className="max-w-5xl mx-auto">
            <div className="mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 tracking-tight">
                The 7-Tier Progressive Credit Ladder
              </h2>
              <p className="text-slate-600 text-base sm:text-lg mt-3 max-w-2xl">
                Unbanked enterprises start with micro-facilities and unlock higher capital tiers exclusively through on-time repayments. Defaulting results in a 2-tier reduction.
              </p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
              <table className="w-full text-left border-collapse text-xs md:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100/70 text-slate-700">
                    <th className="py-3.5 px-4 font-semibold">Tier Level</th>
                    <th className="py-3.5 px-4 font-semibold">Maximum Facility</th>
                    <th className="py-3.5 px-4 font-semibold">Qualification Requirement</th>
                    <th className="py-3.5 px-4 font-semibold">Default Consequence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  <tr>
                    <td className="py-3 px-4 font-medium font-mono text-slate-900">Level 1</td>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-950">$50.00</td>
                    <td className="py-3 px-4 text-slate-600">KYC verification and merchant till receipt</td>
                    <td className="py-3 px-4 text-slate-500">Floor tier</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium font-mono text-slate-900">Level 2</td>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-950">$150.00</td>
                    <td className="py-3 px-4 text-slate-600">1 completed on-time repayment cycle</td>
                    <td className="py-3 px-4 text-slate-500">Demoted to Level 1</td>
                  </tr>
                  <tr className="bg-blue-50/60 font-medium">
                    <td className="py-3 px-4 font-mono text-blue-700">Level 3 (Active Demo)</td>
                    <td className="py-3 px-4 font-mono font-bold text-blue-700">$350.00</td>
                    <td className="py-3 px-4 text-slate-800">2 cumulative on-time repayments</td>
                    <td className="py-3 px-4 text-slate-500">Demoted to Level 1</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium font-mono text-slate-900">Level 4</td>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-950">$750.00</td>
                    <td className="py-3 px-4 text-slate-600">3 cumulative on-time repayments</td>
                    <td className="py-3 px-4 text-slate-500">Demoted to Level 2</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium font-mono text-slate-900">Level 5</td>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-950">$1,500.00</td>
                    <td className="py-3 px-4 text-slate-600">5 cumulative on-time repayments</td>
                    <td className="py-3 px-4 text-slate-500">Demoted to Level 3</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium font-mono text-slate-900">Level 6</td>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-950">$3,000.00</td>
                    <td className="py-3 px-4 text-slate-600">8 cumulative on-time repayments</td>
                    <td className="py-3 px-4 text-slate-500">Demoted to Level 4</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium font-mono text-slate-900">Level 7</td>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-950">$5,000.00</td>
                    <td className="py-3 px-4 text-slate-600">12 cumulative on-time repayments</td>
                    <td className="py-3 px-4 text-slate-500">Demoted to Level 5</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 4 · TECHNICAL ARCHITECTURE SPECIFICATIONS                         */}
        {/* ========================================================================= */}
        <section className="py-14 px-4 sm:px-6 lg:px-8 border-b border-slate-200 bg-white">
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center divide-y md:divide-y-0 md:divide-x divide-slate-200">
              <div className="pt-2 md:pt-0">
                <div className="text-3xl md:text-4xl font-extrabold text-slate-950 font-mono">420 ms</div>
                <div className="text-xs text-slate-600 mt-1 uppercase tracking-wider font-semibold">Underwriting Latency</div>
              </div>
              <div className="pt-4 md:pt-0">
                <div className="text-3xl md:text-4xl font-extrabold text-slate-950 font-mono">7 Tiers</div>
                <div className="text-xs text-slate-600 mt-1 uppercase tracking-wider font-semibold">Credit Ladder Scale</div>
              </div>
              <div className="pt-4 md:pt-0">
                <div className="text-3xl md:text-4xl font-extrabold text-slate-950 font-mono">0 Collateral</div>
                <div className="text-xs text-slate-600 mt-1 uppercase tracking-wider font-semibold">Behavioral Derisking</div>
              </div>
              <div className="pt-4 md:pt-0">
                <div className="text-3xl md:text-4xl font-extrabold text-slate-950 font-mono">100% ACID</div>
                <div className="text-xs text-slate-600 mt-1 uppercase tracking-wider font-semibold">DynamoDB Transactions</div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 5 · STANDOUT CALL TO ACTION                                       */}
        {/* ========================================================================= */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 text-center bg-slate-900 text-white">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Test the autonomous credit engine
            </h2>
            <p className="text-slate-300 text-base sm:text-lg mt-4 max-w-xl mx-auto">
              Simulate document ingestion, review the deterministic score calculation, or inspect the borrower and investor interfaces.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 mt-8">
              <Link
                to="/wizard"
                className="bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-base px-7 py-3.5 rounded-lg shadow-sm transition-all"
              >
                Launch Underwriting Demo
              </Link>
              <Link
                to="/borrower"
                className="bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 font-medium text-base px-6 py-3.5 rounded-lg transition-all"
              >
                Open Borrower Portal
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-white py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded bg-blue-600 text-white font-bold flex items-center justify-center text-[10px]">
              L
            </div>
            <span className="font-bold text-slate-900 text-sm">LenderX</span>
            <span>Micro-Credit &amp; Working Capital Infrastructure</span>
          </div>

          <div className="flex items-center gap-6 font-medium">
            <Link to="/" className="hover:text-slate-900 transition-colors">Platform</Link>
            <a href="#how-it-works" className="hover:text-slate-900 transition-colors">How It Works</a>
            <Link to="/borrower" className="hover:text-slate-900 transition-colors">Borrower Portal</Link>
            <Link to="/lender" className="hover:text-slate-900 transition-colors">Investor Marketplace</Link>
            <Link to="/manifesto" className="hover:text-slate-900 transition-colors">API &amp; Docs</Link>
          </div>

          <div>
            © {new Date().getFullYear()} LenderX. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
