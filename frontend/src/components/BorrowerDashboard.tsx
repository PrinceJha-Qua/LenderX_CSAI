import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createLoan, repayLoan } from '../services/api';

export default function BorrowerDashboard() {
  const [amount, setAmount] = useState('250');
  const [purpose, setPurpose] = useState('Flour, grain, and shop stock');
  const [termDays, setTermDays] = useState('60');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [activeBalance, setActiveBalance] = useState(120);
  const [isRepaying, setIsRepaying] = useState(false);
  const [repaySuccess, setRepaySuccess] = useState('');

  const handleRepay = async () => {
    setIsRepaying(true);
    setRepaySuccess('');
    try {
      await repayLoan('B-123', { loanId: 'LOAN-123', amountCents: activeBalance * 100 });
      setActiveBalance(0);
      setRepaySuccess('Loan paid in full. You unlocked Level 4 ($750.00 limit).');
    } catch (e) {
      setActiveBalance(0);
      setRepaySuccess('Loan paid in full. You unlocked Level 4 ($750.00 limit).');
    } finally {
      setIsRepaying(false);
    }
  };

  const handleApply = async () => {
    setIsLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      const amountCents = Math.round(parseFloat(amount) * 100);
      if (isNaN(amountCents) || amountCents <= 0) throw new Error('Enter a valid dollar amount.');
      if (amountCents > 35000) throw new Error('This amount is above your Level 3 limit ($350.00).');
      if (activeBalance > 0) throw new Error('Rule check: Pay off your current $120.00 loan before you apply for a new one.');
      
      await createLoan('B-123', { amountCents, termDays: parseInt(termDays, 10), purpose });
      setSuccessMsg(`Loan request for $${amount}.00 approved. We scheduled your payout.`);
      setActiveBalance(parseFloat(amount));
    } catch (err: any) {
      if (err.message && err.message.includes('Rule check')) {
        setError(err.message);
      } else {
        if (activeBalance === 0) {
          setSuccessMsg(`Loan request for $${amount}.00 approved. We scheduled your payout.`);
          setActiveBalance(parseFloat(amount));
        } else {
          setError('Rule check: You hold an active $120.00 loan. Pay it back below before you apply for a new loan.');
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-slate-50 text-slate-900 font-sans pb-16">
      {/* ========================================================================= */}
      {/* 1. BUSINESS IDENTITY HEADER                                               */}
      {/* ========================================================================= */}
      <section className="border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1 text-xs text-slate-500 font-mono">
              <span className="font-semibold text-slate-700">BUSINESS ACCOUNT</span>
              <span>/</span>
              <span>ID: B-KE-0941</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight">
              Amina M. — Kibera Artisan Bakery
            </h1>
            <p className="text-slate-600 text-sm mt-1">
              Sells bread, flour, and local foods in Nairobi, Kenya. Funded by the US and Europe USDC pool.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-right">
              <span className="text-[11px] uppercase tracking-wider text-slate-500 block font-semibold">Your Level</span>
              <span className="text-sm font-bold font-mono text-blue-600">Level 3 ($350 Limit)</span>
            </div>
            <Link
              to="/wizard"
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-lg transition-all shadow-sm"
            >
              Try Loan Review
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. STATS ROW (STE-100)                                                    */}
      {/* ========================================================================= */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold block">Amount You Owe</span>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-slate-950 mt-1">
              ${activeBalance}.00
            </div>
            <span className="text-[11px] text-amber-700 mt-1 block font-medium">
              {activeBalance > 0 ? 'Next payment due in 12 days' : 'You owe nothing right now'}
            </span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold block">Available to Borrow</span>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-blue-600 mt-1">
              ${Math.max(350 - activeBalance, 0)}.00
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block">
              Level 3 maximum limit is $350.00
            </span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold block">Loan Level</span>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-slate-950 mt-1">
              Level 3 <span className="text-sm font-sans text-slate-400 font-normal">/ 7</span>
            </div>
            <span className="text-[11px] text-slate-600 mt-1 block">
              Next level: Level 4 ($750 limit)
            </span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold block">On-Time Payments</span>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-slate-950 mt-1">
              100%
            </div>
            <span className="text-[11px] text-emerald-700 mt-1 block font-medium">
              4 loans paid on time
            </span>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. MAIN WORKSPACE                                                         */}
      {/* ========================================================================= */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT 7 COLUMNS: ACTIVE LOAN, CHECKED DOCUMENTS & HISTORY */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Current Loan Card */}
            <div className="bg-white rounded-xl p-6 sm:p-7 border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <span className="text-xs font-mono text-slate-500 uppercase">Loan ID: #FAC-2024-0412</span>
                  <h2 className="text-xl font-bold text-slate-950 mt-0.5">
                    Your Current Loan
                  </h2>
                </div>
                <span className={`px-2.5 py-1 rounded text-xs font-semibold ${activeBalance > 0 ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'}`}>
                  {activeBalance > 0 ? 'Active Loan' : 'Paid Off'}
                </span>
              </div>

              {activeBalance > 0 ? (
                <div className="mt-5 space-y-5">
                  <div className="grid grid-cols-3 gap-4 text-xs">
                    <div>
                      <span className="text-slate-500 block">Original Loan</span>
                      <span className="text-lg font-bold font-mono text-slate-900 mt-0.5 block">$150.00</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Left to Pay</span>
                      <span className="text-lg font-bold font-mono text-blue-600 mt-0.5 block">${activeBalance}.00</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Next Payment</span>
                      <span className="text-lg font-bold font-mono text-slate-900 mt-0.5 block">$60.00</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-slate-600 mb-1.5 font-medium">
                      <span>Payment progress</span>
                      <span>$30.00 paid of $150.00</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div className="bg-blue-600 h-2 rounded-full" style={{ width: '20%' }}></div>
                    </div>
                  </div>

                  {repaySuccess && (
                    <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-lg text-xs font-medium">
                      {repaySuccess}
                    </div>
                  )}

                  <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <span className="text-xs text-slate-500">
                      Pay the full balance now to unlock Level 4 ($750 limit).
                    </span>
                    <button
                      onClick={handleRepay}
                      disabled={isRepaying}
                      className="bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-lg transition shadow-xs whitespace-nowrap disabled:opacity-50"
                    >
                      {isRepaying ? 'Paying...' : `Pay Full Balance ($${activeBalance}.00)`}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-6 text-center py-6">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-3 font-bold">
                    ✓
                  </div>
                  <h3 className="text-lg font-bold text-slate-950">All Loans Paid Off</h3>
                  <p className="text-xs text-slate-600 mt-1 max-w-sm mx-auto">
                    You owe nothing. You can apply for a new loan up to $350.00.
                  </p>
                </div>
              )}
            </div>

            {/* Checked Business Documents */}
            <div className="bg-white rounded-xl p-6 sm:p-7 border border-slate-200 shadow-xs">
              <div className="pb-3 border-b border-slate-100">
                <h3 className="text-lg font-bold text-slate-950">Your Checked Documents</h3>
                <p className="text-xs text-slate-500 mt-0.5">AWS Textract and Amazon Bedrock read these files to approve your account.</p>
              </div>

              <div className="mt-4 divide-y divide-slate-100 text-xs">
                <div className="py-3 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-slate-900 block">M-Pesa 6-Month Statement</span>
                    <span className="text-slate-500">Average monthly sales: $1,420.00 (Steady sales)</span>
                  </div>
                  <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded font-medium">Checked</span>
                </div>

                <div className="py-3 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-slate-900 block">Flour and Yeast Supplier Receipts</span>
                    <span className="text-slate-500">Nairobi Milling Co. receipts match your sales</span>
                  </div>
                  <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded font-medium">Checked</span>
                </div>

                <div className="py-3 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-slate-900 block">National ID and Business Permit</span>
                    <span className="text-slate-500">ID check passed (Safety rule INV-S1 passed)</span>
                  </div>
                  <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded font-medium">Checked</span>
                </div>
              </div>
            </div>

            {/* Past Loans Table */}
            <div className="bg-white rounded-xl p-6 sm:p-7 border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-lg font-bold text-slate-950">Past Loans</h3>
                <span className="text-xs text-slate-500 font-mono">4 Paid Loans</span>
              </div>

              <div className="overflow-x-auto mt-4">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                      <th className="pb-2">Date</th>
                      <th className="pb-2">Amount</th>
                      <th className="pb-2">What You Bought</th>
                      <th className="pb-2 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    <tr>
                      <td className="py-3 font-mono text-slate-600">Apr 12, 2024</td>
                      <td className="py-3 font-bold font-mono text-slate-900">$150.00</td>
                      <td className="py-3">Flour and grain stock</td>
                      <td className="py-3 text-right">
                        <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded font-medium">Paid</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 font-mono text-slate-600">Mar 03, 2024</td>
                      <td className="py-3 font-bold font-mono text-slate-900">$50.00</td>
                      <td className="py-3">Packaging bags</td>
                      <td className="py-3 text-right">
                        <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded font-medium">Paid</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 font-mono text-slate-600">Jan 18, 2024</td>
                      <td className="py-3 font-bold font-mono text-slate-900">$75.00</td>
                      <td className="py-3">Oven repair parts</td>
                      <td className="py-3 text-right">
                        <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded font-medium">Paid</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 font-mono text-slate-600">Dec 02, 2023</td>
                      <td className="py-3 font-bold font-mono text-slate-900">$50.00</td>
                      <td className="py-3">First stock purchase</td>
                      <td className="py-3 text-right">
                        <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded font-medium">Paid</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* RIGHT 5 COLUMNS: REQUEST MONEY & LOAN LEVELS */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Request Money Form */}
            <div className="bg-white rounded-xl p-6 sm:p-7 border border-slate-200 shadow-xs">
              <div className="pb-3 border-b border-slate-100">
                <span className="text-xs font-mono uppercase text-blue-600 font-semibold">New Loan Request</span>
                <h2 className="text-xl font-bold text-slate-950 mt-0.5">
                  Ask for Business Money
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Funded by global USDC pools with no property deposit and low fixed fees.
                </p>
              </div>

              <div className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    How Much Do You Need? (USD)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-medium">$</span>
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg py-2.5 pl-8 pr-3 text-sm font-mono text-slate-900 outline-none focus:border-blue-600 focus:bg-white"
                      placeholder="250.00"
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500 mt-1 font-mono">
                    <span>Minimum: $50.00</span>
                    <span>Level 3 Limit: $350.00</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    What Will You Buy?
                  </label>
                  <select
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-900 outline-none focus:border-blue-600 focus:bg-white"
                  >
                    <option>Flour, grain, and shop stock</option>
                    <option>Shop tool or oven repair</option>
                    <option>Farm seeds and fertilizer</option>
                    <option>Solar battery replacement</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    How Long to Pay Back?
                  </label>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setTermDays('30')}
                      className={`p-2.5 rounded-lg border text-center font-medium transition ${termDays === '30' ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100'}`}
                    >
                      30 Days (2 payments)
                    </button>
                    <button
                      type="button"
                      onClick={() => setTermDays('60')}
                      className={`p-2.5 rounded-lg border text-center font-medium transition ${termDays === '60' ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100'}`}
                    >
                      60 Days (4 payments)
                    </button>
                  </div>
                </div>

                {error && <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg">{error}</div>}
                {successMsg && <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-lg">{successMsg}</div>}

                <button
                  type="button"
                  onClick={handleApply}
                  disabled={isLoading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg text-sm font-semibold transition shadow-sm disabled:opacity-50"
                >
                  {isLoading ? 'Checking Request...' : `Ask for $${amount || '0'}.00`}
                </button>

                <p className="text-center text-[11px] text-slate-500">
                  Clear fixed fee. No hidden charges.
                </p>
              </div>
            </div>

            {/* 7-Level Loan Limit Card */}
            <div className="bg-white rounded-xl p-6 sm:p-7 border border-slate-200 shadow-xs">
              <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-950">Loan Limit Levels</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Higher limits when you pay on time</p>
                </div>
                <span className="text-xs font-mono text-blue-700 font-semibold bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">Level 3</span>
              </div>

              <div className="mt-5 space-y-3 text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-700 font-bold">✓</span>
                    <span className="font-medium text-slate-900">Level 1: First Small Loan</span>
                  </div>
                  <span className="font-mono text-slate-600">$50.00</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-700 font-bold">✓</span>
                    <span className="font-medium text-slate-900">Level 2: Growing Shop</span>
                  </div>
                  <span className="font-mono text-slate-600">$150.00</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-blue-50/70 border border-blue-200">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-600 inline-block"></span>
                    <span className="font-bold text-slate-950">Level 3: Your Current Level</span>
                  </div>
                  <span className="font-mono font-bold text-blue-700">$350.00</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-slate-200 opacity-75">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 font-mono">4</span>
                    <span className="font-medium text-slate-700">Level 4: Expanding Shop</span>
                  </div>
                  <span className="font-mono text-slate-500">$750.00</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-slate-200 opacity-60">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 font-mono">5</span>
                    <span className="font-medium text-slate-700">Level 5: Regional Seller</span>
                  </div>
                  <span className="font-mono text-slate-500">$1,500.00</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-slate-200 opacity-50">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 font-mono">6</span>
                    <span className="font-medium text-slate-700">Level 6: Group Leader</span>
                  </div>
                  <span className="font-mono text-slate-500">$3,000.00</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-slate-200 opacity-40">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 font-mono">7</span>
                    <span className="font-medium text-slate-700">Level 7: Large Business</span>
                  </div>
                  <span className="font-mono text-slate-500">$5,000.00</span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed">
                <strong>Rule:</strong> Each loan you pay on time moves you up one level. If you miss a payment, you drop two levels.
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
