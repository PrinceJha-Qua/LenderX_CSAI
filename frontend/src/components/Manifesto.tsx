import React from 'react';
import { Link } from 'react-router-dom';

export default function Manifesto() {
  return (
    <div className="w-full min-h-screen bg-slate-50 text-slate-900 font-sans pb-20 selection:bg-blue-600 selection:text-white">
      {/* ========================================================================= */}
      {/* 1. GUIDE HEADER                                                           */}
      {/* ========================================================================= */}
      <section className="pt-14 pb-14 px-4 sm:px-6 lg:px-8 border-b border-slate-200 bg-white">
        <div className="max-w-4xl mx-auto">
          <div className="text-xs font-mono font-semibold text-blue-600 mb-2">
            TECHNICAL GUIDE
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-950 tracking-tight leading-tight">
            How LenderX Checks Loans and Protects Money
          </h1>

          <p className="text-slate-600 text-base md:text-lg leading-relaxed mt-4 max-w-3xl">
            This guide explains our math score formula, the 7 loan levels, our database safety rules, and our risk stress tests in simple words.
          </p>

          <div className="flex flex-wrap items-center gap-3 mt-6 text-xs text-slate-600 font-mono">
            <span className="bg-slate-100 border border-slate-200 px-2.5 py-1 rounded">Version: 2.5.0</span>
            <span className="bg-slate-100 border border-slate-200 px-2.5 py-1 rounded">Speed: 420ms</span>
            <span className="bg-slate-100 border border-slate-200 px-2.5 py-1 rounded">Saves: All-or-Nothing</span>
            <span className="bg-slate-100 border border-slate-200 px-2.5 py-1 rounded">Test Tool: quantitative_engine</span>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. GUIDE CONTENT                                                          */}
      {/* ========================================================================= */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-16">
        
        {/* Section 1 */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-blue-600 font-bold">PART 1</span>
            <span className="text-slate-300">/</span>
            <h2 className="text-2xl font-bold text-slate-950">Why Small Shops Need Better Loans</h2>
          </div>
          <p className="text-sm md:text-base text-slate-700 leading-relaxed">
            Over 400 million small businesses operate in cash or mobile-money markets. Standard banks ask for tax audits, land titles, or property deposits. Small merchants keep daily records in M-Pesa statements and paper supplier receipts, so banks turn them down.
          </p>
          <div className="p-4 bg-white rounded-xl border border-slate-200 text-xs text-slate-700 leading-relaxed shadow-xs">
            <strong>Main Idea:</strong> Small shops are often good borrowers, but banks lack tools to read informal records. LenderX reads daily sales instead of asking for property deposits.
          </div>
        </section>

        {/* Section 1B: Cross-Border USDC Strategy */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-blue-600 font-bold">PART 2</span>
            <span className="text-slate-300">/</span>
            <h2 className="text-2xl font-bold text-slate-950">Why We Use Crypto and USDC Pools</h2>
          </div>
          <p className="text-sm md:text-base text-slate-700 leading-relaxed">
            Loan interest rates vary widely across the world. Savers in low-interest regions like the US and Europe often earn small bank yields (1% to 4%). Meanwhile, small businesses in high-interest countries often pay 28% to 60%+ per year for working capital.
          </p>
          <p className="text-sm md:text-base text-slate-700 leading-relaxed">
            Traditional bank wires cannot bridge this gap for small loans because wire fees cost up to 7% and take days. LenderX solves this by pooling digital dollars (USDC) from low-rate countries and moving funds across borders in seconds for pennies.
          </p>
        </section>

        {/* Section 2 */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-blue-600 font-bold">PART 3</span>
            <span className="text-slate-300">/</span>
            <h2 className="text-2xl font-bold text-slate-950">The Math Score Formula</h2>
          </div>
          <p className="text-sm md:text-base text-slate-700 leading-relaxed">
            AI only reads and cleans raw numbers from documents. A strict math formula calculates the final score from 0 to 100. Every loan needs a score of 60 or higher.
          </p>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs font-mono text-xs sm:text-sm text-slate-800 overflow-x-auto">
            <div className="text-blue-600 font-bold mb-2">Score Formula:</div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 leading-relaxed">
              Total Score = (0.35 * Sales Rate) + (0.25 * Profit Margin) + (0.20 * Past Payments) + (0.20 * ID Rules)
            </div>
            <ul className="mt-4 space-y-2 text-xs text-slate-600 font-sans">
              <li><strong>Sales Rate (35%):</strong> Checks 90 days of mobile money sales and how steady daily income is.</li>
              <li><strong>Profit Margin (25%):</strong> Compares supplier costs against total sales to verify the shop makes money.</li>
              <li><strong>Past Payments (20%):</strong> Checks if you paid back earlier loans on time.</li>
              <li><strong>ID Rules (20%):</strong> Checks your government ID, shop permit, and confirms you have no unpaid loan.</li>
            </ul>
          </div>
        </section>

        {/* Section 3 */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-blue-600 font-bold">PART 4</span>
            <span className="text-slate-300">/</span>
            <h2 className="text-2xl font-bold text-slate-950">The 7 Loan Levels</h2>
          </div>
          <p className="text-sm md:text-base text-slate-700 leading-relaxed">
            New businesses start at Level 1 ($50.00). Each loan you pay back on time moves your account up one level and unlocks larger loan limits.
          </p>

          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold">
                  <th className="py-3 px-4">Level</th>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Max Loan</th>
                  <th className="py-3 px-4">Max Length</th>
                  <th className="py-3 px-4">Requirement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                <tr>
                  <td className="py-2.5 px-4 font-mono font-medium">Level 1</td>
                  <td className="py-2.5 px-4">First Small Loan</td>
                  <td className="py-2.5 px-4 font-mono font-semibold">$50.00</td>
                  <td className="py-2.5 px-4">30 Days</td>
                  <td className="py-2.5 px-4 text-slate-600">Check ID and 1 shop receipt</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-mono font-medium">Level 2</td>
                  <td className="py-2.5 px-4">Growing Shop</td>
                  <td className="py-2.5 px-4 font-mono font-semibold">$150.00</td>
                  <td className="py-2.5 px-4">45 Days</td>
                  <td className="py-2.5 px-4 text-slate-600">Pay back 1 loan on time</td>
                </tr>
                <tr className="bg-blue-50/60 font-semibold">
                  <td className="py-2.5 px-4 font-mono text-blue-700">Level 3</td>
                  <td className="py-2.5 px-4 text-slate-900">Active Business</td>
                  <td className="py-2.5 px-4 font-mono text-blue-700">$350.00</td>
                  <td className="py-2.5 px-4">60 Days</td>
                  <td className="py-2.5 px-4 text-slate-600">Pay back 2 loans on time</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-mono font-medium">Level 4</td>
                  <td className="py-2.5 px-4">Expanding Shop</td>
                  <td className="py-2.5 px-4 font-mono font-semibold">$750.00</td>
                  <td className="py-2.5 px-4">90 Days</td>
                  <td className="py-2.5 px-4 text-slate-600">Pay back 3 loans on time</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-mono font-medium">Level 5</td>
                  <td className="py-2.5 px-4">Regional Seller</td>
                  <td className="py-2.5 px-4 font-mono font-semibold">$1,500.00</td>
                  <td className="py-2.5 px-4">120 Days</td>
                  <td className="py-2.5 px-4 text-slate-600">Pay back 5 loans on time</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-mono font-medium">Level 6</td>
                  <td className="py-2.5 px-4">Group Leader</td>
                  <td className="py-2.5 px-4 font-mono font-semibold">$3,000.00</td>
                  <td className="py-2.5 px-4">180 Days</td>
                  <td className="py-2.5 px-4 text-slate-600">Pay back 7 loans on time</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-mono font-medium">Level 7</td>
                  <td className="py-2.5 px-4">Large Business</td>
                  <td className="py-2.5 px-4 font-mono font-semibold">$5,000.00</td>
                  <td className="py-2.5 px-4">365 Days</td>
                  <td className="py-2.5 px-4 text-slate-600">Pay back 10 loans on time</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-500 italic">
            Drop Rule: If you are over 15 days late on a payment, your account drops 2 levels. If you miss a payment by over 30 days, the safety backup fund covers the loss.
          </p>
        </section>

        {/* Section 4 */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-blue-600 font-bold">PART 5</span>
            <span className="text-slate-300">/</span>
            <h2 className="text-2xl font-bold text-slate-950">Three Database Safety Rules</h2>
          </div>
          <p className="text-sm md:text-base text-slate-700 leading-relaxed">
            Financial software must never lose money or make math errors. LenderX protects every account with three strict rules:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <span className="font-mono text-xs text-blue-600 font-bold block mb-1">RULE 1 (INV-S1)</span>
              <h3 className="text-base font-bold text-slate-950 mb-2">One Active Loan Only</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                A business cannot take a second loan before paying back its current loan. DynamoDB enforces this check before saving with <code className="font-mono bg-slate-100 text-[11px] p-0.5 rounded">attribute_not_exists(active_loan_id)</code>.
              </p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <span className="font-mono text-xs text-blue-600 font-bold block mb-1">RULE 2 (INV-S2)</span>
              <h3 className="text-base font-bold text-slate-950 mb-2">Safe Investor Funding</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Investor funds lock and save in one all-or-nothing step (<code className="font-mono bg-slate-100 text-[11px] p-0.5 rounded">TransactWriteItems</code>). Two people cannot fund the same loan twice.
              </p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <span className="font-mono text-xs text-blue-600 font-bold block mb-1">RULE 3 (INV-S3)</span>
              <h3 className="text-base font-bold text-slate-950 mb-2">Exact Cent Math</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                The system never uses decimal floating-point math. It stores and adds every dollar as whole cents to prevent rounding mistakes.
              </p>
            </div>
          </div>
        </section>

        {/* Section 5 */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-blue-600 font-bold">PART 6</span>
            <span className="text-slate-300">/</span>
            <h2 className="text-2xl font-bold text-slate-950">Risk Stress Testing Tool</h2>
          </div>
          <p className="text-sm md:text-base text-slate-700 leading-relaxed">
            LenderX includes an offline Python math test package (<code className="font-mono bg-slate-100 px-1 py-0.5 rounded text-xs text-slate-800">quantitative_engine</code>). It tests how the loan pool holds up during hard economic times:
          </p>

          <div className="space-y-3 text-xs sm:text-sm text-slate-700">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <strong>1. Level Movement Check:</strong> Uses Markov Chain math to predict how many businesses move up or down the 7 loan levels over time.
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <strong>2. Unpaid Loan Risk Check:</strong> Calculates how close a shop is to missing payments when seasonal sales drop.
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <strong>3. 50,000 Economy Tests:</strong> Runs 50,000 simulated bad economy scenarios (Z = -2.0) to decide how much money goes into the safety backup fund.
            </div>
          </div>

          <div className="bg-slate-950 text-slate-200 font-mono p-4 rounded-xl text-xs">
            <div className="text-slate-500 mb-1"># Run the full stress test in your terminal:</div>
            <div>$ python3 -m quantitative_engine.run_full_simulation</div>
          </div>
        </section>

        {/* Action Footer */}
        <section className="pt-8 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/wizard"
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-lg transition shadow-sm"
          >
            Try Loan Demo
          </Link>
          <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
            <Link to="/borrower" className="hover:text-slate-950 transition-colors">For Businesses</Link>
            <Link to="/lender" className="hover:text-slate-950 transition-colors">For Investors</Link>
            <Link to="/" className="hover:text-slate-950 transition-colors">Home</Link>
          </div>
        </section>
      </main>
    </div>
  );
}
