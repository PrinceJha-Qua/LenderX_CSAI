import React from 'react';
import { Link } from 'react-router-dom';

export default function Manifesto() {
  return (
    <div className="w-full min-h-screen bg-[#F9F6F0] text-stone-900 font-sans pb-20 selection:bg-[#F3DCD5] selection:text-[#8B3319]">
      {/* ========================================================================= */}
      {/* 1. DOCUMENTATION HEADER                                                   */}
      {/* ========================================================================= */}
      <section className="pt-14 pb-14 px-4 sm:px-6 lg:px-8 border-b border-[#E8E2D5] bg-[#FDFCF9]">
        <div className="max-w-4xl mx-auto">
          {/* Eyebrow */}
          <div className="flex items-center gap-3 mb-4">
            <span className="h-[1px] w-8 bg-stone-300"></span>
            <span className="font-serif italic text-stone-600 text-sm md:text-base">
              System Architecture &amp; Formal Specifications
            </span>
            <span className="h-[1px] w-8 bg-stone-300"></span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal text-stone-900 leading-[1.15] tracking-tight">
            Deterministic micro-credit underwriting &amp; <span className="italic text-[#96371A]">capital rails.</span>
          </h1>

          <p className="text-stone-600 text-base md:text-lg leading-relaxed mt-4 max-w-3xl">
            A complete technical specification of the LenderX autonomous credit engine, mathematical risk formulas, DynamoDB single-table invariants, and quantitative macroeconomic stress testing models.
          </p>

          <div className="flex flex-wrap items-center gap-4 mt-6 text-xs text-stone-500 font-mono">
            <span className="bg-white border border-stone-200 px-2.5 py-1 rounded">Version: 2.4.0-OIH</span>
            <span className="bg-white border border-stone-200 px-2.5 py-1 rounded">Underwriting Latency: 420ms</span>
            <span className="bg-white border border-stone-200 px-2.5 py-1 rounded">ACID Guarantee: 100% DynamoDB Atomic</span>
            <span className="bg-white border border-stone-200 px-2.5 py-1 rounded">Python Suite: quantitative_engine</span>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. SPECIFICATION CONTENT                                                  */}
      {/* ========================================================================= */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-16">
        
        {/* Section 1: The Formal Problem */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-[#96371A] font-semibold">SECTION 01</span>
            <span className="text-stone-300">/</span>
            <h2 className="font-serif text-2xl text-stone-900 font-medium">The Structural Capital Access Barrier</h2>
          </div>
          <p className="text-sm md:text-base text-stone-700 leading-relaxed">
            Over 400 million micro, small, and medium enterprises (MSMEs) across emerging markets operate in informal or semi-formal cash economies. Traditional commercial banks require audited financial statements, title deeds, or physical chattel collateral. Because small merchants keep transactional records across mobile money ledgers (e.g. M-Pesa, MTN Mobile Money) and hand-written supplier invoices, they are systematically excluded from formal credit markets.
          </p>
          <div className="p-4 bg-white rounded-lg border border-stone-200 text-xs text-stone-700 leading-relaxed">
            <strong>Key Insight:</strong> Informal MSMEs are not fundamentally uncreditworthy; rather, traditional credit scoring models rely on credit bureau histories that do not exist for unbanked operators. LenderX replaces collateral requirements with deterministic behavioral underwriting anchored to verifiable commercial turnover.
          </div>
        </section>

        {/* Section 2: Mathematical Risk Scoring Model */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-[#96371A] font-semibold">SECTION 02</span>
            <span className="text-stone-300">/</span>
            <h2 className="font-serif text-2xl text-stone-900 font-medium">Deterministic Underwriting Scoring Model</h2>
          </div>
          <p className="text-sm md:text-base text-stone-700 leading-relaxed">
            LenderX eliminates black-box AI hallucinations by bounding large language model extractions to a deterministic mathematical scoring formula. The composite risk score <code className="font-mono bg-stone-100 px-1 py-0.5 rounded text-xs">S_risk ∈ [0, 100]</code> is strictly evaluated via four parameterized vectors:
          </p>

          <div className="bg-white p-6 rounded-xl border border-stone-200/90 shadow-2xs font-mono text-xs sm:text-sm text-stone-800 overflow-x-auto">
            <div className="text-[#96371A] font-semibold mb-2">Mathematical Formulation:</div>
            <div className="p-3 bg-stone-50 rounded border border-stone-200 leading-relaxed">
              S_risk = 0.35 · S_turnover + 0.25 · S_margin + 0.20 · S_repayment + 0.20 · S_invariants
            </div>
            <ul className="mt-4 space-y-2 text-xs text-stone-600 font-sans">
              <li><strong>S_turnover (35%):</strong> Evaluates 90-day mobile money turnover velocity, consistency, and standard deviation of daily gross receipts.</li>
              <li><strong>S_margin (25%):</strong> Ratio of verified supplier invoice expenses to gross inflows, confirming positive unit cash generation.</li>
              <li><strong>S_repayment (20%):</strong> Historical on-time settlement score across prior progressive ladder cycles on the platform.</li>
              <li><strong>S_invariants (20%):</strong> Verification of KYC national registry matches, trade licenses, and absence of active unencumbered debt.</li>
            </ul>
          </div>
        </section>

        {/* Section 3: The 7-Tier Progressive Ladder Specification */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-[#96371A] font-semibold">SECTION 03</span>
            <span className="text-stone-300">/</span>
            <h2 className="font-serif text-2xl text-stone-900 font-medium">Progressive Credit Ladder Architecture</h2>
          </div>
          <p className="text-sm md:text-base text-stone-700 leading-relaxed">
            Borrowers enter the platform at Level 1 ($50.00 micro-working-capital). Each on-time completed repayment advances the borrower to the subsequent tier, unlocking progressively higher limits and longer tenors.
          </p>

          <div className="bg-white rounded-xl border border-stone-200/90 shadow-2xs overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-stone-200 bg-[#FDFCF9] text-stone-600 font-medium">
                  <th className="py-3 px-4">Tier</th>
                  <th className="py-3 px-4">Classification</th>
                  <th className="py-3 px-4">Credit Ceiling</th>
                  <th className="py-3 px-4">Maximum Tenor</th>
                  <th className="py-3 px-4">Advancement Rule</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-800">
                <tr>
                  <td className="py-2.5 px-4 font-mono font-medium">Level 1</td>
                  <td className="py-2.5 px-4">Entry Micro</td>
                  <td className="py-2.5 px-4 font-mono font-semibold">$50.00</td>
                  <td className="py-2.5 px-4">30 Days</td>
                  <td className="py-2.5 px-4 text-stone-600">KYC verification + 1 trade receipt</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-mono font-medium">Level 2</td>
                  <td className="py-2.5 px-4">Merchant Growth</td>
                  <td className="py-2.5 px-4 font-mono font-semibold">$150.00</td>
                  <td className="py-2.5 px-4">45 Days</td>
                  <td className="py-2.5 px-4 text-stone-600">1 completed Level 1 cycle</td>
                </tr>
                <tr className="bg-[#FBF0EB]/60">
                  <td className="py-2.5 px-4 font-mono font-medium text-[#96371A]">Level 3</td>
                  <td className="py-2.5 px-4 font-semibold text-stone-900">Enterprise Merchant</td>
                  <td className="py-2.5 px-4 font-mono font-bold text-[#96371A]">$350.00</td>
                  <td className="py-2.5 px-4">60 Days</td>
                  <td className="py-2.5 px-4 text-stone-600">2 on-time completed cycles</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-mono font-medium">Level 4</td>
                  <td className="py-2.5 px-4">Commercial Expansion</td>
                  <td className="py-2.5 px-4 font-mono font-semibold">$750.00</td>
                  <td className="py-2.5 px-4">90 Days</td>
                  <td className="py-2.5 px-4 text-stone-600">3 on-time completed cycles</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-mono font-medium">Level 5</td>
                  <td className="py-2.5 px-4">Regional Trader</td>
                  <td className="py-2.5 px-4 font-mono font-semibold">$1,500.00</td>
                  <td className="py-2.5 px-4">120 Days</td>
                  <td className="py-2.5 px-4 text-stone-600">5 on-time completed cycles</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-mono font-medium">Level 6</td>
                  <td className="py-2.5 px-4">Cooperative Leader</td>
                  <td className="py-2.5 px-4 font-mono font-semibold">$3,000.00</td>
                  <td className="py-2.5 px-4">180 Days</td>
                  <td className="py-2.5 px-4 text-stone-600">7 on-time completed cycles</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-mono font-medium">Level 7</td>
                  <td className="py-2.5 px-4">Sovereign Enterprise</td>
                  <td className="py-2.5 px-4 font-mono font-semibold">$5,000.00</td>
                  <td className="py-2.5 px-4">365 Days</td>
                  <td className="py-2.5 px-4 text-stone-600">10 on-time completed cycles</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-stone-500 italic">
            Penalty Rule: Any loan past due by &gt;15 days incurs a strict 2-tier demotion. A loan past due by &gt;30 days is transitioned to default and absorbed by the CECL loss buffer.
          </p>
        </section>

        {/* Section 4: DynamoDB Invariants & Integer-Cent Precision */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-[#96371A] font-semibold">SECTION 04</span>
            <span className="text-stone-300">/</span>
            <h2 className="font-serif text-2xl text-stone-900 font-medium">Database Invariants &amp; Financial Precision</h2>
          </div>
          <p className="text-sm md:text-base text-stone-700 leading-relaxed">
            Financial state machines cannot tolerate eventual consistency bugs, race conditions, or floating point rounding errors. LenderX guarantees strict correctness through three verifiable architectural invariants:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-5 rounded-lg border border-stone-200">
              <span className="font-mono text-xs text-[#96371A] font-bold block mb-1">INVARIANT INV-S1</span>
              <h3 className="font-serif text-lg text-stone-900 font-medium mb-2">Single Active Loan</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                A borrower cannot open a second loan while an existing facility has a non-zero balance. Enforced via DynamoDB condition expressions: <code className="font-mono bg-stone-100 text-[11px] p-0.5 rounded">attribute_not_exists(active_loan_id)</code>.
              </p>
            </div>

            <div className="bg-white p-5 rounded-lg border border-stone-200">
              <span className="font-mono text-xs text-[#96371A] font-bold block mb-1">INVARIANT INV-S2</span>
              <h3 className="font-serif text-lg text-stone-900 font-medium mb-2">Atomic Syndication</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Investor commitments execute via <code className="font-mono bg-stone-100 text-[11px] p-0.5 rounded">TransactWriteItems</code>, locking the loan facility and updating investor ledgers in an all-or-nothing transaction.
              </p>
            </div>

            <div className="bg-white p-5 rounded-lg border border-stone-200">
              <span className="font-mono text-xs text-[#96371A] font-bold block mb-1">INVARIANT INV-S3</span>
              <h3 className="font-serif text-lg text-stone-900 font-medium mb-2">Integer-Cent Arithmetic</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Zero IEEE 754 floating point arithmetic in ledger calculations. All balances, installments, and interest tranches are stored and calculated strictly as signed 64-bit integer cents.
              </p>
            </div>
          </div>
        </section>

        {/* Section 5: Quantitative Engine & Macro Stress Testing */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-[#96371A] font-semibold">SECTION 05</span>
            <span className="text-stone-300">/</span>
            <h2 className="font-serif text-2xl text-stone-900 font-medium">Quantitative Mathematical Simulation Engine</h2>
          </div>
          <p className="text-sm md:text-base text-stone-700 leading-relaxed">
            The platform includes an industrial quantitative risk modeling package in Python (<code className="font-mono bg-stone-100 px-1 py-0.5 rounded text-xs">quantitative_engine</code>) to certify credit portfolio resilience under severe macroeconomic distress:
          </p>

          <div className="space-y-3 text-xs sm:text-sm text-stone-700">
            <div className="bg-white p-4 rounded-lg border border-stone-200">
              <strong>1. Discrete-Time Markov Chain (DTMC):</strong> Models transition probability matrix across all 7 tiers plus Default (absorbing state) with empirical ergodic convergence verification.
            </div>
            <div className="bg-white p-4 rounded-lg border border-stone-200">
              <strong>2. Structural Default Boundary:</strong> Calculates Merton distance-to-default and Black-Cox first-passage times given seasonal agricultural volatility.
            </div>
            <div className="bg-white p-4 rounded-lg border border-stone-200">
              <strong>3. 50,000-Scenario Copula Monte Carlo:</strong> Simulates systemic macroeconomic credit contraction (Z = -2.0) using Gaussian vs. Student-t heavy-tail copulas to calibrate CECL loan loss reserves.
            </div>
          </div>

          <div className="bg-[#1C1917] text-stone-300 font-mono p-4 rounded-lg text-xs">
            <div className="text-stone-500 mb-1"># Execute full simulation suite in terminal:</div>
            <div>$ python3 -m quantitative_engine.run_full_simulation</div>
          </div>
        </section>

        {/* Section 6: Navigation / Links */}
        <section className="pt-8 border-t border-stone-200 flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/wizard"
            className="bg-[#8B3319] hover:bg-[#742B14] text-white text-xs sm:text-sm font-medium px-5 py-2.5 rounded-md transition shadow-xs"
          >
            Run Autonomous Underwriting Demo →
          </Link>
          <div className="flex items-center gap-4 text-xs font-medium text-stone-600">
            <Link to="/borrower" className="hover:text-stone-900">For Businesses Dashboard</Link>
            <span>·</span>
            <Link to="/lender" className="hover:text-stone-900">For Investors Marketplace</Link>
            <span>·</span>
            <Link to="/" className="hover:text-stone-900">Home Platform</Link>
          </div>
        </section>
      </main>
    </div>
  );
}
