import React from 'react';
import { Link } from 'react-router-dom';

export default function MainLandingPage() {
  return (
    <div className="w-full min-h-screen bg-[#F9F6F0] text-stone-900 font-sans selection:bg-[#F3DCD5] selection:text-[#8B3319]">
      <main>
        {/* ========================================================================= */}
        {/* HERO SECTION · DIRECTLY MATCHING THE EDITORIAL SPECIFICATION              */}
        {/* ========================================================================= */}
        <section className="pt-14 pb-16 px-4 sm:px-6 lg:px-8 border-b border-[#E8E2D5]">
          <div className="max-w-5xl mx-auto text-center">
            {/* Pill / Decorative Eyebrow above headline */}
            <div className="flex items-center justify-center gap-3 mb-5">
              <span className="h-[1px] w-8 md:w-14 bg-stone-300"></span>
              <span className="font-serif italic text-stone-700 text-base md:text-lg tracking-wide">
                Micro-Credit Platform
              </span>
              <span className="h-[1px] w-8 md:w-14 bg-stone-300"></span>
            </div>

            {/* Main Headline */}
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-normal text-stone-900 leading-[1.12] tracking-tight">
              Working capital for <span className="italic text-[#96371A]">small businesses.</span>
            </h1>

            {/* Subtitle - Calm, factual, no hype */}
            <p className="text-base sm:text-lg md:text-xl text-stone-600 max-w-2xl mx-auto leading-relaxed mt-5 font-normal">
              LenderX helps informal merchants and smallholder businesses access short-term,
              unsecured loans using business documents and transaction data.
            </p>

            {/* Action Buttons - Refined rounded-md, not oversized pill */}
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mt-8 mb-14">
              <Link
                to="/borrower"
                className="bg-[#8B3319] hover:bg-[#742B14] text-white px-6 py-3 rounded-md font-medium text-sm md:text-base shadow-xs transition inline-flex items-center gap-2"
              >
                Explore the platform <span className="text-white/80">→</span>
              </Link>
              <a
                href="#how-it-works"
                className="bg-white/90 hover:bg-white border border-stone-300 text-stone-800 px-6 py-3 rounded-md font-medium text-sm md:text-base shadow-xs transition"
              >
                See how it works
              </a>
            </div>
          </div>

          {/* Single Focal Point: High-Quality Grounded Photograph of Entrepreneur */}
          <div className="max-w-6xl mx-auto px-2 sm:px-4">
            <div className="rounded-2xl md:rounded-3xl overflow-hidden shadow-sm border border-stone-200/90 bg-stone-100">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCF-stl_u4s_KPJxz1BeeqDHhRGzoTEhjPGnEoerJyVgcWoxVQT4uVeOVGM_f-QbylwXDk_GSlO0tbrrY52ZG6V1m5tdWypRTdS5hlEiiS8HwD4e1B1zbt8tDsN2P78YKTEyU_Js2fmY9ncBjAoivRkaxTtuabZiAvZAj8fsI_QMk_xhD6dmMOutncrd2xRUUA55TG51PYGqBEa0jQqx-xY2NboDiWqnJyoI6LDpskiC-_wYojO-o6g"
                alt="Smallholder bakery merchant in her artisan shop with bread racks and oven"
                className="w-full h-[320px] sm:h-[420px] md:h-[500px] lg:h-[540px] object-cover object-[center_35%] filter brightness-[0.98]"
              />
            </div>

            {/* 4 Point Grid directly anchored beneath the image */}
            <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-stone-200/80 pt-8 pb-3 text-center mt-3">
              <div className="px-4 py-3">
                <h3 className="font-serif text-lg md:text-xl text-stone-900 font-medium">Loan size</h3>
                <p className="text-xs md:text-sm text-stone-600 mt-1 font-normal">Set by the lending programme</p>
              </div>
              <div className="px-4 py-3">
                <h3 className="font-serif text-lg md:text-xl text-stone-900 font-medium">Decision process</h3>
                <p className="text-xs md:text-sm text-stone-600 mt-1 font-normal">Document-led assessment</p>
              </div>
              <div className="px-4 py-3">
                <h3 className="font-serif text-lg md:text-xl text-stone-900 font-medium">Repayment</h3>
                <p className="text-xs md:text-sm text-stone-600 mt-1 font-normal">Based on agreed schedule</p>
              </div>
              <div className="px-4 py-3">
                <h3 className="font-serif text-lg md:text-xl text-stone-900 font-medium">Credit limits</h3>
                <p className="text-xs md:text-sm text-stone-600 mt-1 font-normal">Subject to repayment history</p>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 2 · THE PROBLEM BEING ADDRESSED (NO HYPE, FACTUAL ARCHITECTURE)    */}
        {/* ========================================================================= */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 border-b border-[#E8E2D5] bg-[#FDFCF9]">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-14">
              <span className="font-serif italic text-stone-600 text-sm md:text-base">Structural Context</span>
              <h2 className="font-serif text-3xl sm:text-4xl text-stone-900 font-normal mt-1">
                The micro-credit delivery challenge.
              </h2>
              <p className="text-stone-600 text-sm md:text-base max-w-2xl mx-auto mt-3">
                Why small-ticket working capital has remained inaccessible to viable informal businesses.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-[#F9F6F0] p-7 rounded-xl border border-stone-200/80">
                <div className="text-xs font-semibold text-[#96371A] tracking-wider mb-2 font-mono">01 · DOCUMENTATION</div>
                <h3 className="font-serif text-xl text-stone-900 font-medium mb-2">Informal Record-Keeping</h3>
                <p className="text-xs md:text-sm text-stone-600 leading-relaxed">
                  Over 70% of micro-enterprises operate through handwritten sales books, mobile money statements, and supplier receipts rather than audited balance sheets or formal bureau files.
                </p>
              </div>

              <div className="bg-[#F9F6F0] p-7 rounded-xl border border-stone-200/80">
                <div className="text-xs font-semibold text-[#96371A] tracking-wider mb-2 font-mono">02 · LOAN COSTS</div>
                <h3 className="font-serif text-xl text-stone-900 font-medium mb-2">Underwriting Cost Parity</h3>
                <p className="text-xs md:text-sm text-stone-600 leading-relaxed">
                  Traditional manual underwriting requires weeks of officer time and costs roughly $100 per file regardless of whether the loan is $150 or $50,000, rendering small loans economically infeasible for commercial banks.
                </p>
              </div>

              <div className="bg-[#F9F6F0] p-7 rounded-xl border border-stone-200/80">
                <div className="text-xs font-semibold text-[#96371A] tracking-wider mb-2 font-mono">03 · CAPITAL GAP</div>
                <h3 className="font-serif text-xl text-stone-900 font-medium mb-2">Informal Moneylenders</h3>
                <p className="text-xs md:text-sm text-stone-600 leading-relaxed">
                  Without formal access, merchants requiring emergency restocking turn to local lenders charging 40% to 120% APR. LenderX provides transparent terms backed by verifiable commercial turnover.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 3 · HOW IT WORKS (THE 4 REAL ARCHITECTURAL STAGES)                 */}
        {/* ========================================================================= */}
        <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 border-b border-[#E8E2D5]">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-14">
              <span className="font-serif italic text-stone-600 text-sm md:text-base">System Architecture</span>
              <h2 className="font-serif text-3xl sm:text-4xl text-stone-900 font-normal mt-1">
                How assessment and disbursement work.
              </h2>
              <p className="text-stone-600 text-sm md:text-base max-w-2xl mx-auto mt-3">
                AI is strictly advisory: it parses noisy documents into structured features, while deterministic mathematics makes all credit decisions.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-xl border border-stone-200 shadow-xs">
                <div className="text-xs font-semibold text-stone-400 font-mono mb-2">STEP 01</div>
                <h3 className="font-serif text-lg text-stone-900 font-medium mb-2">Document Ingestion</h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Borrowers upload mobile money statements, supplier invoices, or harvest manifests. AWS Textract parses raw OCR text and table cells.
                </p>
              </div>

              <div className="bg-white p-6 rounded-xl border border-stone-200 shadow-xs">
                <div className="text-xs font-semibold text-stone-400 font-mono mb-2">STEP 02</div>
                <h3 className="font-serif text-lg text-stone-900 font-medium mb-2">Feature Extraction</h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Amazon Bedrock normalizes unstructured text into structured revenue, volatility, and cash flow values bounded by strict Zod schema validation.
                </p>
              </div>

              <div className="bg-white p-6 rounded-xl border border-stone-200 shadow-xs">
                <div className="text-xs font-semibold text-stone-400 font-mono mb-2">STEP 03</div>
                <h3 className="font-serif text-lg text-stone-900 font-medium mb-2">Scoring Engine</h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  A pure TypeScript mathematical engine computes risk formulation (S_risk ≥ 60 threshold) and verifies single-loan invariants.
                </p>
              </div>

              <div className="bg-white p-6 rounded-xl border border-stone-200 shadow-xs">
                <div className="text-xs font-semibold text-stone-400 font-mono mb-2">STEP 04</div>
                <h3 className="font-serif text-lg text-stone-900 font-medium mb-2">Atomic Settlement</h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  DynamoDB TransactWriteItems executes funding with integer-cent accuracy, while AWS Step Functions monitors loan maturity.
                </p>
              </div>
            </div>

            <div className="text-center mt-10">
              <Link
                to="/wizard"
                className="inline-flex items-center gap-2 bg-[#8B3319] hover:bg-[#742B14] text-white px-5 py-2.5 rounded-md text-sm font-medium transition shadow-xs"
              >
                Launch Underwriting Simulation <span>→</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 4 · THE 7-TIER PROGRESSIVE CREDIT LADDER                           */}
        {/* ========================================================================= */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 border-b border-[#E8E2D5] bg-[#FDFCF9]">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <span className="font-serif italic text-stone-600 text-sm md:text-base">Risk Derisking</span>
              <h2 className="font-serif text-3xl sm:text-4xl text-stone-900 font-normal mt-1">
                The 7-Tier Progressive Credit Ladder.
              </h2>
              <p className="text-stone-600 text-sm md:text-base max-w-2xl mx-auto mt-3">
                Borrowers start with modest limits and unlock larger working capital purely through verified on-time repayments. Defaults incur an automatic 2-tier reduction.
              </p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-xs">
              <table className="w-full text-left border-collapse text-xs md:text-sm">
                <thead>
                  <tr className="border-b border-stone-200 bg-[#F9F6F0] text-stone-700">
                    <th className="py-3.5 px-4 font-semibold">Tier Level</th>
                    <th className="py-3.5 px-4 font-semibold">Maximum Facility</th>
                    <th className="py-3.5 px-4 font-semibold">Qualification Requirement</th>
                    <th className="py-3.5 px-4 font-semibold">Default Consequence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-800">
                  <tr>
                    <td className="py-3 px-4 font-medium">Level 1</td>
                    <td className="py-3 px-4 font-serif text-base text-[#96371A] font-medium">$50.00</td>
                    <td className="py-3 px-4 text-stone-600">Initial registration & basic document pass</td>
                    <td className="py-3 px-4 text-stone-500">Floor tier</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium">Level 2</td>
                    <td className="py-3 px-4 font-serif text-base text-[#96371A] font-medium">$150.00</td>
                    <td className="py-3 px-4 text-stone-600">1 completed on-time repayment cycle</td>
                    <td className="py-3 px-4 text-stone-500">Demoted to Level 1</td>
                  </tr>
                  <tr className="bg-stone-50/60">
                    <td className="py-3 px-4 font-medium">Level 3 (Current Demo)</td>
                    <td className="py-3 px-4 font-serif text-base text-[#96371A] font-medium">$350.00</td>
                    <td className="py-3 px-4 text-stone-600">2 cumulative on-time repayments</td>
                    <td className="py-3 px-4 text-stone-500">Demoted to Level 1</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium">Level 4</td>
                    <td className="py-3 px-4 font-serif text-base text-[#96371A] font-medium">$750.00</td>
                    <td className="py-3 px-4 text-stone-600">3 cumulative on-time repayments</td>
                    <td className="py-3 px-4 text-stone-500">Demoted to Level 2</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium">Level 5</td>
                    <td className="py-3 px-4 font-serif text-base text-[#96371A] font-medium">$1,500.00</td>
                    <td className="py-3 px-4 text-stone-600">5 cumulative on-time repayments</td>
                    <td className="py-3 px-4 text-stone-500">Demoted to Level 3</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium">Level 6</td>
                    <td className="py-3 px-4 font-serif text-base text-[#96371A] font-medium">$3,000.00</td>
                    <td className="py-3 px-4 text-stone-600">8 cumulative on-time repayments</td>
                    <td className="py-3 px-4 text-stone-500">Demoted to Level 4</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium">Level 7</td>
                    <td className="py-3 px-4 font-serif text-base text-[#96371A] font-medium">$5,000.00</td>
                    <td className="py-3 px-4 text-stone-600">12 cumulative on-time repayments</td>
                    <td className="py-3 px-4 text-stone-500">Demoted to Level 5</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 5 · STAT BANNER (VERIFIED TECHNICAL ARCHITECTURE INVARIANTS)      */}
        {/* ========================================================================= */}
        <section className="py-14 px-4 sm:px-6 lg:px-8 border-b border-[#E8E2D5] bg-[#F4F0E6]">
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center divide-y md:divide-y-0 md:divide-x divide-stone-300/80">
              <div className="pt-2 md:pt-0">
                <div className="font-serif text-3xl md:text-4xl text-stone-900 font-normal">420 ms</div>
                <div className="text-xs text-stone-600 mt-1 uppercase tracking-wider font-medium">Underwriting Latency</div>
              </div>
              <div className="pt-4 md:pt-0">
                <div className="font-serif text-3xl md:text-4xl text-stone-900 font-normal">7 Tiers</div>
                <div className="text-xs text-stone-600 mt-1 uppercase tracking-wider font-medium">Credit Ladder Scale</div>
              </div>
              <div className="pt-4 md:pt-0">
                <div className="font-serif text-3xl md:text-4xl text-stone-900 font-normal">0 Collateral</div>
                <div className="text-xs text-stone-600 mt-1 uppercase tracking-wider font-medium">Behavioral Alignment</div>
              </div>
              <div className="pt-4 md:pt-0">
                <div className="font-serif text-3xl md:text-4xl text-stone-900 font-normal">100% ACID</div>
                <div className="text-xs text-stone-600 mt-1 uppercase tracking-wider font-medium">Single-Table Transactions</div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 6 · CALL TO ACTION                                                */}
        {/* ========================================================================= */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 text-center bg-[#F9F6F0]">
          <div className="max-w-3xl mx-auto">
            <h2 className="font-serif text-3xl sm:text-4xl text-stone-900 font-normal">
              Built on mathematical certainty, not hype.
            </h2>
            <p className="text-stone-600 text-sm md:text-base leading-relaxed mt-4 max-w-xl mx-auto">
              Test the autonomous underwriting engine in real-time or examine the borrower and investor interfaces.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 mt-8">
              <Link
                to="/wizard"
                className="bg-[#8B3319] hover:bg-[#742B14] text-white px-6 py-3 rounded-md font-medium text-sm md:text-base shadow-xs transition"
              >
                Run Underwriting Simulation →
              </Link>
              <Link
                to="/borrower"
                className="bg-white border border-stone-300 text-stone-800 hover:bg-stone-50 px-6 py-3 rounded-md font-medium text-sm md:text-base shadow-xs transition"
              >
                Open Borrower Portal
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* ========================================================================= */}
      {/* EDITORIAL FOOTER                                                          */}
      {/* ========================================================================= */}
      <footer className="border-t border-[#E8E2D5] bg-[#FDFCF9] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-stone-500">
          <div className="flex items-center gap-3">
            <span className="font-serif text-lg font-bold text-stone-900">
              Lender<span className="text-[#96371A]">X</span>
            </span>
            <span className="text-stone-300">|</span>
            <span>Autonomous Micro-Credit &amp; Regenerative Capital</span>
          </div>

          <div className="flex items-center gap-6">
            <Link to="/" className="hover:text-stone-900 transition">Platform</Link>
            <a href="#how-it-works" className="hover:text-stone-900 transition">How it works</a>
            <Link to="/borrower" className="hover:text-stone-900 transition">For businesses</Link>
            <Link to="/lender" className="hover:text-stone-900 transition">For investors</Link>
            <Link to="/manifesto" className="hover:text-stone-900 transition">Docs</Link>
          </div>

          <div>
            © {new Date().getFullYear()} LenderX. Engineered for Open Innovation 2026.
          </div>
        </div>
      </footer>
    </div>
  );
}
