import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export default function MainLandingPage() {
  // Interactive workbench state
  const [inflowVariance, setInflowVariance] = useState(0);
  const [isRepaid, setIsRepaid] = useState(false);

  // Math calculation:
  // Total Score = 0.35 * Sales Rate + 0.25 * Profit Margin + 0.20 * Past Payments + 0.20 * Safety Rules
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
  const activeTier = isRepaid ? 'Level 4' : 'Level 3';
  const creditLimit = isRepaid ? '$750.00' : '$350.00';

  return (
    <div className="w-full min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-600 selection:text-white">
      <main>
        {/* ========================================================================= */}
        {/* HERO SECTION · GLOBAL USDC BRIDGE STRATEGY (STE-100)                      */}
        {/* ========================================================================= */}
        <section className="pt-16 pb-20 px-4 sm:px-6 lg:px-8 border-b border-slate-200 bg-white">
          <div className="max-w-5xl mx-auto text-center">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-950 tracking-tight leading-[1.12]">
              Lower-cost business loans powered by global USDC pools
            </h1>

            <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed mt-5">
              People in low-interest countries like the US and Europe pool USDC together. LenderX checks mobile money sales and sends money fast to small shops facing high local interest rates.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 mt-8 mb-16">
              <Link
                to="/wizard"
                className="bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-base px-7 py-3.5 rounded-lg shadow-sm hover:shadow transition-all"
              >
                Try Loan Demo
              </Link>
              <Link
                to="/manifesto"
                className="bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-medium text-base px-6 py-3.5 rounded-lg transition-all"
              >
                Read Technical Guide
              </Link>
            </div>
          </div>

          {/* ======================================================================= */}
          {/* INTERACTIVE PRODUCT WORKBENCH WITH USDC CROSS-BORDER BRIDGE             */}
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
                  <span className="ml-3 text-slate-300">lenderx-usdc-bridge://B-KE-0941</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="hidden sm:inline">US/EU Pool to Nairobi</span>
                  <span className="text-emerald-400">420ms Speed</span>
                  <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded">USDC RAIL</span>
                </div>
              </div>

              {/* 3-Column Interactive Workbench */}
              <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
                {/* Column 1: Business Records */}
                <div className="lg:col-span-4 p-5 sm:p-6 bg-slate-50/70 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Sales and Receipts
                      </span>
                      <span className="text-xs font-mono bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded">
                        M-PESA
                      </span>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-lg p-4 font-mono text-xs shadow-2xs space-y-2">
                      <div className="font-semibold text-slate-900 border-b border-slate-100 pb-2">
                        Kibera Artisan Bakery
                      </div>
                      <div className="text-slate-600 flex justify-between">
                        <span>City:</span>
                        <span className="text-slate-900">Nairobi, Kenya</span>
                      </div>
                      <div className="text-slate-600 flex justify-between">
                        <span>Local Bank Rate:</span>
                        <span className="text-rose-600 font-semibold">~28% to 60% APR</span>
                      </div>
                      <div className="text-slate-600 flex justify-between">
                        <span>90-Day Sales:</span>
                        <span className="text-slate-900 font-semibold">$4,260.00</span>
                      </div>
                      <div className="text-slate-600 flex justify-between">
                        <span>Daily Average:</span>
                        <span className="text-slate-900">38 sales per day</span>
                      </div>
                      <div className="text-slate-600 flex justify-between">
                        <span>Main Supplier:</span>
                        <span className="text-slate-900">Nairobi Flour Mills</span>
                      </div>
                    </div>

                    {/* Interactive Stress Slider */}
                    <div className="mt-5 bg-white border border-slate-200 p-3.5 rounded-lg">
                      <div className="flex justify-between text-xs text-slate-700 font-medium mb-1.5">
                        <span>Test Sales Changes:</span>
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
                        Move the slider to see how drops in daily sales change the score.
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-200 text-xs text-slate-500">
                    AWS Textract reads text and numbers from uploaded receipts.
                  </div>
                </div>

                {/* Column 2: Score Math */}
                <div className="lg:col-span-4 p-5 sm:p-6 bg-white flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Score Calculation
                      </span>
                      <span className="text-xs font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                        PASS AT 60.0
                      </span>
                    </div>

                    <div className="space-y-3 font-mono text-xs">
                      <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                        <div className="flex justify-between text-slate-700">
                          <span>Sales Rate (35%):</span>
                          <span className="font-semibold text-slate-900">{currentTurnover} / 100</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
                          <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${currentTurnover}%` }}></div>
                        </div>
                      </div>

                      <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                        <div className="flex justify-between text-slate-700">
                          <span>Profit Margin (25%):</span>
                          <span className="font-semibold text-slate-900">{marginScore} / 100</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
                          <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${marginScore}%` }}></div>
                        </div>
                      </div>

                      <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                        <div className="flex justify-between text-slate-700">
                          <span>Past Payments (20%):</span>
                          <span className="font-semibold text-slate-900">{repaymentScore} / 100</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
                          <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${repaymentScore}%` }}></div>
                        </div>
                      </div>

                      <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                        <div className="flex justify-between text-slate-700">
                          <span>ID and Rules (20%):</span>
                          <span className="font-semibold text-slate-900">{invariantScore} / 100</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
                          <div className="bg-emerald-600 h-1.5 rounded-full" style={{ width: `${invariantScore}%` }}></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Total Output */}
                  <div className="pt-4 mt-4 border-t border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] text-slate-500 uppercase font-semibold block">Total Score</span>
                      <span className="text-2xl font-bold font-mono text-slate-950">{compositeScore}</span>
                    </div>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded ${isApproved ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'}`}>
                      {isApproved ? 'APPROVED' : 'NOT APPROVED'}
                    </span>
                  </div>
                </div>

                {/* Column 3: USDC Transfer and Database Save */}
                <div className="lg:col-span-4 p-5 sm:p-6 bg-slate-50/70 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        USDC Pool and Save
                      </span>
                      <span className="text-xs font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                        USDC + DB
                      </span>
                    </div>

                    <div className="bg-slate-900 text-slate-200 p-4 rounded-lg font-mono text-xs space-y-2 border border-slate-800">
                      <div className="text-slate-400"># Cross-border USDC payout</div>
                      <div>
                        <span className="text-blue-400">Source Pool:</span> "US & EU USDC Pool"
                      </div>
                      <div>
                        <span className="text-blue-400">Transfer Rail:</span> "USDC Digital Dollar"
                      </div>
                      <div>
                        <span className="text-blue-400">Account:</span> "BORROWER#KE-0941"
                      </div>
                      <div>
                        <span className="text-blue-400">Loan State:</span> {isRepaid ? '"PAID OFF"' : '"ACTIVE"'}
                      </div>
                      <div>
                        <span className="text-blue-400">Amount Owed:</span> {isRepaid ? '0.00 USDC' : '250.00 USDC'}
                      </div>
                      <div>
                        <span className="text-blue-400">Current Level:</span> {activeTier} ({creditLimit})
                      </div>
                    </div>

                    <div className="mt-4">
                      {isRepaid ? (
                        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800">
                          <span className="font-semibold block mb-0.5">Loan Paid Off</span>
                          Amina M. returned 250.00 USDC to the pool and unlocked Level 4 ($750.00).
                        </div>
                      ) : (
                        <button
                          onClick={() => setIsRepaid(true)}
                          className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs py-3 px-4 rounded-lg transition-all shadow-xs"
                        >
                          Test Full Payment (250.00 USDC)
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-200 text-xs text-slate-500">
                    USDC moves money across borders for pennies. DynamoDB saves each amount in exact cents.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* STRATEGIC SECTION · THE CROSS-BORDER INTEREST RATE BRIDGE (USDC)          */}
        {/* ========================================================================= */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 border-b border-slate-200 bg-slate-50">
          <div className="max-w-5xl mx-auto">
            <div className="mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 tracking-tight">
                Why we connect low-rate savings to high-rate markets
              </h2>
              <p className="text-slate-600 text-base sm:text-lg mt-3 max-w-3xl">
                Banks charge high wire fees and keep loan rates high in growing countries. Crypto and USDC move pooled money across borders in seconds at very low cost.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-0 rounded-xl overflow-hidden border border-slate-200 shadow-xs bg-white divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
              {/* Left: Low-Rate Pools */}
              <div className="p-7 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-mono font-bold text-blue-600 uppercase">
                    Low-Rate Regions (US &amp; Europe)
                  </span>
                  <h3 className="text-xl font-bold text-slate-950 mt-2 mb-3">
                    Savers Pool USDC Together
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    In the US and Europe, local bank accounts pay low savings interest. People pool digital dollars (USDC) together on LenderX to fund small shops directly.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-500">Pool Target Return</span>
                  <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">8.4% Yearly</span>
                </div>
              </div>

              {/* Center: The Crypto & USDC Rail */}
              <div className="p-7 bg-slate-950 text-white flex flex-col justify-between">
                <div>
                  <span className="text-xs font-mono font-bold text-blue-400 uppercase">
                    Crypto and USDC Rail
                  </span>
                  <h3 className="text-xl font-bold text-white mt-2 mb-3">
                    Fast, Low-Fee Transfers
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Standard bank wires take days and cost up to 7% in fees. Those fees eat up small $50 or $250 loans. USDC sends exact digital dollars across borders in seconds for pennies.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Transfer Asset</span>
                  <span className="font-bold text-blue-400">USDC (1:1 USD)</span>
                </div>
              </div>

              {/* Right: High-Rate Markets */}
              <div className="p-7 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-mono font-bold text-blue-600 uppercase">
                    High-Rate Markets (Kenya, Rwanda)
                  </span>
                  <h3 className="text-xl font-bold text-slate-950 mt-2 mb-3">
                    Small Shops Pay Fair Rates
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Local banks and moneylenders often charge 28% to 60% interest per year. Checked shops borrow from the global USDC pool at fair, clear rates based on their sales.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-500">Local Rates Avoided</span>
                  <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">28% to 60%+</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* HOW IT WORKS SECTION (STE-100)                                            */}
        {/* ========================================================================= */}
        <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 border-b border-slate-200 bg-white">
          <div className="max-w-5xl mx-auto">
            <div className="mb-14">
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 tracking-tight">
                How LenderX reviews and sends money
              </h2>
              <p className="text-slate-600 text-base sm:text-lg mt-3 max-w-2xl">
                Global pools provide the USDC. AI reads shop paperwork. Simple math rules make the final decision.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="p-6 rounded-xl border border-slate-200 bg-slate-50/50">
                <span className="text-xs font-mono font-semibold text-blue-600 block mb-2">STEP 1</span>
                <h3 className="text-lg font-semibold text-slate-950 mb-2">Pool USDC</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  People in low-interest regions like the US and Europe add USDC into a shared lending pool.
                </p>
              </div>

              <div className="p-6 rounded-xl border border-slate-200 bg-slate-50/50">
                <span className="text-xs font-mono font-semibold text-blue-600 block mb-2">STEP 2</span>
                <h3 className="text-lg font-semibold text-slate-950 mb-2">Read Documents</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  AWS Textract and Amazon Bedrock read mobile money sales and supplier receipts into clean numbers.
                </p>
              </div>

              <div className="p-6 rounded-xl border border-slate-200 bg-slate-50/50">
                <span className="text-xs font-mono font-semibold text-blue-600 block mb-2">STEP 3</span>
                <h3 className="text-lg font-semibold text-slate-950 mb-2">Calculate Score</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Our math program calculates a score from 0 to 100. Shops with 60 or higher and no unpaid loan pass.
                </p>
              </div>

              <div className="p-6 rounded-xl border border-slate-200 bg-slate-50/50">
                <span className="text-xs font-mono font-semibold text-blue-600 block mb-2">STEP 4</span>
                <h3 className="text-lg font-semibold text-slate-950 mb-2">Send USDC Fast</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  USDC transfers funds across borders for pennies. DynamoDB and Step Functions track repayments safely.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 7-LEVEL LOAN LIMITS TABLE (STE-100)                                       */}
        {/* ========================================================================= */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 border-b border-slate-200 bg-slate-50">
          <div className="max-w-5xl mx-auto">
            <div className="mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 tracking-tight">
                How loan limits grow over time
              </h2>
              <p className="text-slate-600 text-base sm:text-lg mt-3 max-w-2xl">
                New shops start with small loans. Pay back on time to unlock larger amounts. If you miss a payment, your limit drops by two levels.
              </p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
              <table className="w-full text-left border-collapse text-xs md:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100/70 text-slate-700">
                    <th className="py-3.5 px-4 font-semibold">Level</th>
                    <th className="py-3.5 px-4 font-semibold">Maximum Loan</th>
                    <th className="py-3.5 px-4 font-semibold">How to Reach This Level</th>
                    <th className="py-3.5 px-4 font-semibold">If You Miss a Payment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  <tr>
                    <td className="py-3 px-4 font-medium font-mono text-slate-900">Level 1</td>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-950">$50.00</td>
                    <td className="py-3 px-4 text-slate-600">Verify your ID and one business receipt</td>
                    <td className="py-3 px-4 text-slate-500">Stay at Level 1</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium font-mono text-slate-900">Level 2</td>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-950">$150.00</td>
                    <td className="py-3 px-4 text-slate-600">Pay back 1 loan on time</td>
                    <td className="py-3 px-4 text-slate-500">Drop to Level 1</td>
                  </tr>
                  <tr className="bg-blue-50/60 font-medium">
                    <td className="py-3 px-4 font-mono text-blue-700">Level 3 (Demo Account)</td>
                    <td className="py-3 px-4 font-mono font-bold text-blue-700">$350.00</td>
                    <td className="py-3 px-4 text-slate-800">Pay back 2 loans on time</td>
                    <td className="py-3 px-4 text-slate-500">Drop to Level 1</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium font-mono text-slate-900">Level 4</td>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-950">$750.00</td>
                    <td className="py-3 px-4 text-slate-600">Pay back 3 loans on time</td>
                    <td className="py-3 px-4 text-slate-500">Drop to Level 2</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium font-mono text-slate-900">Level 5</td>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-950">$1,500.00</td>
                    <td className="py-3 px-4 text-slate-600">Pay back 5 loans on time</td>
                    <td className="py-3 px-4 text-slate-500">Drop to Level 3</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium font-mono text-slate-900">Level 6</td>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-950">$3,000.00</td>
                    <td className="py-3 px-4 text-slate-600">Pay back 8 loans on time</td>
                    <td className="py-3 px-4 text-slate-500">Drop to Level 4</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium font-mono text-slate-900">Level 7</td>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-950">$5,000.00</td>
                    <td className="py-3 px-4 text-slate-600">Pay back 12 loans on time</td>
                    <td className="py-3 px-4 text-slate-500">Drop to Level 5</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SPECS RIBBON (STE-100)                                                    */}
        {/* ========================================================================= */}
        <section className="py-14 px-4 sm:px-6 lg:px-8 border-b border-slate-200 bg-white">
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center divide-y md:divide-y-0 md:divide-x divide-slate-200">
              <div className="pt-2 md:pt-0">
                <div className="text-3xl md:text-4xl font-extrabold text-slate-950 font-mono">420 ms</div>
                <div className="text-xs text-slate-600 mt-1 uppercase tracking-wider font-semibold">Decision Time</div>
              </div>
              <div className="pt-4 md:pt-0">
                <div className="text-3xl md:text-4xl font-extrabold text-slate-950 font-mono">USDC</div>
                <div className="text-xs text-slate-600 mt-1 uppercase tracking-wider font-semibold">Low-Fee Crypto Rail</div>
              </div>
              <div className="pt-4 md:pt-0">
                <div className="text-3xl md:text-4xl font-extrabold text-slate-950 font-mono">$0 Deposit</div>
                <div className="text-xs text-slate-600 mt-1 uppercase tracking-wider font-semibold">No Property Needed</div>
              </div>
              <div className="pt-4 md:pt-0">
                <div className="text-3xl md:text-4xl font-extrabold text-slate-950 font-mono">100% Safe</div>
                <div className="text-xs text-slate-600 mt-1 uppercase tracking-wider font-semibold">All-or-Nothing Saves</div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* CALL TO ACTION (STE-100)                                                  */}
        {/* ========================================================================= */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 text-center bg-slate-900 text-white">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Try the global USDC lending system
            </h2>
            <p className="text-slate-300 text-base sm:text-lg mt-4 max-w-xl mx-auto">
              Upload sample business records, view the math score, or inspect the business and investor USDC pools.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 mt-8">
              <Link
                to="/wizard"
                className="bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-base px-7 py-3.5 rounded-lg shadow-sm transition-all"
              >
                Try Loan Demo
              </Link>
              <Link
                to="/lender"
                className="bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 font-medium text-base px-6 py-3.5 rounded-lg transition-all"
              >
                Open Investor USDC Pool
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
            <span>Global USDC pools for small businesses</span>
          </div>

          <div className="flex items-center gap-6 font-medium">
            <Link to="/" className="hover:text-slate-900 transition-colors">Home</Link>
            <a href="#how-it-works" className="hover:text-slate-900 transition-colors">How It Works</a>
            <Link to="/borrower" className="hover:text-slate-900 transition-colors">For Businesses</Link>
            <Link to="/lender" className="hover:text-slate-900 transition-colors">For Investors</Link>
            <Link to="/manifesto" className="hover:text-slate-900 transition-colors">Technical Guide</Link>
          </div>

          <div>
            © {new Date().getFullYear()} LenderX. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
