import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  createLoan,
  repayLoan,
  getBorrowerState,
  resetDemoData,
  type BackendLoanSnapshot,
} from '../services/api';

const LEVEL_CATALOG = [
  { level: 1, label: 'Level 1: First Small Loan', limit: 50 },
  { level: 2, label: 'Level 2: Growing Shop', limit: 150 },
  { level: 3, label: 'Level 3: Active Business', limit: 350 },
  { level: 4, label: 'Level 4: Expanding Shop', limit: 750 },
  { level: 5, label: 'Level 5: Regional Seller', limit: 1500 },
  { level: 6, label: 'Level 6: Group Leader', limit: 3000 },
  { level: 7, label: 'Level 7: Large Business', limit: 5000 },
];

export default function BorrowerDashboard() {
  const [amount, setAmount] = useState('250');
  const [purpose, setPurpose] = useState('Flour, grain, and shop stock');
  const [termDays, setTermDays] = useState('60');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isRepaying, setIsRepaying] = useState(false);
  const [repaySuccess, setRepaySuccess] = useState('');

  // Live backend state
  const [backendConnected, setBackendConnected] = useState(false);
  const [level, setLevel] = useState(3);
  const [creditLimitDollars, setCreditLimitDollars] = useState(350);
  const [successfulRepayments, setSuccessfulRepayments] = useState(2);
  const [activeLoan, setActiveLoan] = useState<BackendLoanSnapshot | null>({
    loanId: 'FAC-2024-0412',
    borrowerId: 'B-123',
    lenderId: 'LEND-123',
    amount: 15000,
    termDays: 60,
    interestRate: 0.15,
    status: 'REPAYING',
    riskScore: 94,
    totalRepaid: 3000,
    remainingBalance: 12000,
    createdAt: new Date().toISOString(),
    dueDate: null,
    purpose: 'Flour and grain stock',
  });
  const [pastLoans, setPastLoans] = useState<BackendLoanSnapshot[]>([
    {
      loanId: 'FAC-2024-0210',
      borrowerId: 'B-123',
      lenderId: 'LEND-123',
      amount: 15000,
      termDays: 45,
      interestRate: 0.15,
      status: 'COMPLETED',
      riskScore: 91,
      totalRepaid: 17250,
      remainingBalance: 0,
      createdAt: '2024-04-12T00:00:00.000Z',
      dueDate: null,
      purpose: 'Packaging bags and yeast',
    },
    {
      loanId: 'FAC-2023-1202',
      borrowerId: 'B-123',
      lenderId: 'LEND-123',
      amount: 5000,
      termDays: 30,
      interestRate: 0.15,
      status: 'COMPLETED',
      riskScore: 88,
      totalRepaid: 5750,
      remainingBalance: 0,
      createdAt: '2023-12-02T00:00:00.000Z',
      dueDate: null,
      purpose: 'First stock purchase',
    },
  ]);

  const syncFromBackend = useCallback(async () => {
    try {
      const state = await getBorrowerState('B-123');
      setBackendConnected(true);
      setLevel(state.borrower.level);
      setSuccessfulRepayments(state.borrower.successfulRepayments);
      setCreditLimitDollars(Math.round(state.creditLimitCents / 100));
      setActiveLoan(state.activeLoan);
      setPastLoans(state.pastLoans);
    } catch {
      setBackendConnected(false);
    }
  }, []);

  useEffect(() => {
    syncFromBackend();
  }, [syncFromBackend]);

  const activeBalanceDollars = activeLoan ? activeLoan.remainingBalance / 100 : 0;
  const originalPrincipalDollars = activeLoan ? activeLoan.amount / 100 : 0;
  const totalRepaidDollars = activeLoan ? activeLoan.totalRepaid / 100 : 0;
  const totalOwedInitial = originalPrincipalDollars + totalRepaidDollars > 0
    ? activeBalanceDollars + totalRepaidDollars
    : 150;
  const progressPercent = totalOwedInitial > 0
    ? Math.min(100, Math.round((totalRepaidDollars / totalOwedInitial) * 100))
    : 0;

  const nextLevelInfo = LEVEL_CATALOG.find((item) => item.level === Math.min(level + 1, 7));

  const handleRepay = async () => {
    if (!activeLoan) return;
    setIsRepaying(true);
    setRepaySuccess('');
    setError('');
    try {
      const result = await repayLoan('B-123', {
        loanId: activeLoan.loanId,
        amountCents: activeLoan.remainingBalance,
      });
      await syncFromBackend();
      const newLevel = result?.borrower?.level ?? Math.min(level + 1, 7);
      const newLimit = result?.creditLimitCents ? result.creditLimitCents / 100 : 750;
      setRepaySuccess(`Loan paid in full. You unlocked Level ${newLevel} ($${newLimit.toFixed(2)} limit).`);
    } catch (e: any) {
      if (backendConnected) {
        setError(e.message || 'Could not process repayment.');
      } else {
        setActiveLoan(null);
        setLevel(4);
        setCreditLimitDollars(750);
        setRepaySuccess('Loan paid in full (offline mode). You unlocked Level 4 ($750.00 limit).');
      }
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
      if (isNaN(amountCents) || amountCents <= 0) {
        throw new Error('Enter a valid dollar amount.');
      }

      const created = await createLoan('B-123', {
        amountCents,
        termDays: parseInt(termDays, 10),
        purpose,
      });
      await syncFromBackend();
      setSuccessMsg(
        `Loan ${created.loanId} for $${(created.amount / 100).toFixed(2)} approved (Score: ${created.riskScore ?? 94}/100). Ready for USDC funding.`,
      );
    } catch (err: any) {
      if (backendConnected) {
        if (err.message && err.message.includes('active loan')) {
          setError('Rule check: You hold an active loan. Pay it back first before you ask for a new loan.');
        } else if (err.message && err.message.includes('exceeds limit')) {
          setError(`Rule check: This amount is above your Level ${level} limit ($${creditLimitDollars}.00).`);
        } else {
          setError(err.message || 'Loan request rejected by backend rules.');
        }
      } else {
        if (activeBalanceDollars > 0) {
          setError(`Rule check: You hold an active $${activeBalanceDollars.toFixed(2)} loan. Pay it back below before you apply.`);
        } else if (parseFloat(amount) > creditLimitDollars) {
          setError(`This amount is above your Level ${level} limit ($${creditLimitDollars}.00).`);
        } else {
          setSuccessMsg(`Loan request for $${amount}.00 approved (offline mode).`);
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = async () => {
    try {
      await resetDemoData();
      setRepaySuccess('');
      setError('');
      setSuccessMsg('');
      await syncFromBackend();
    } catch {
      setError('Could not reset local backend state.');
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
            <div className="flex flex-wrap items-center gap-2 mb-1 text-xs text-slate-500 font-mono">
              <span className="font-semibold text-slate-700">BUSINESS ACCOUNT</span>
              <span>/</span>
              <span>ID: B-123</span>
              <span className={`px-2 py-0.5 rounded font-semibold ${backendConnected ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-blue-50 text-blue-700 border border-blue-200'}`}>
                {backendConnected ? 'LOCAL BACKEND LIVE' : 'INTERACTIVE DEMO MODE'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight">
              Amina M. — Kibera Artisan Bakery
            </h1>
            <p className="text-slate-600 text-sm mt-1">
              Sells bread, flour, and local foods in Nairobi, Kenya. Funded by the US and Europe USDC pool.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {backendConnected && (
              <button
                onClick={handleReset}
                className="bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium px-3 py-2 rounded-lg transition"
              >
                Reset Demo
              </button>
            )}
            <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-right">
              <span className="text-[11px] uppercase tracking-wider text-slate-500 block font-semibold">Your Level</span>
              <span className="text-sm font-bold font-mono text-blue-600">
                Level {level} (${creditLimitDollars} Limit)
              </span>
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
      {/* 2. STATS ROW                                                              */}
      {/* ========================================================================= */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold block">Amount You Owe</span>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-slate-950 mt-1">
              ${activeBalanceDollars.toFixed(2)}
            </div>
            <span className="text-[11px] text-amber-700 mt-1 block font-medium">
              {activeBalanceDollars > 0 ? 'Next payment due in 12 days' : 'You owe nothing right now'}
            </span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold block">Available to Borrow</span>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-blue-600 mt-1">
              ${activeLoan ? '0.00' : creditLimitDollars.toFixed(2)}
            </div>
            <span className="text-[11px] text-slate-500 mt-1 block">
              Level {level} maximum limit is ${creditLimitDollars.toFixed(2)}
            </span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold block">Loan Level</span>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-slate-950 mt-1">
              Level {level} <span className="text-sm font-sans text-slate-400 font-normal">/ 7</span>
            </div>
            <span className="text-[11px] text-slate-600 mt-1 block">
              {nextLevelInfo && level < 7
                ? `Next level: Level ${nextLevelInfo.level} ($${nextLevelInfo.limit} limit)`
                : 'Maximum level reached'}
            </span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold block">On-Time Payments</span>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-slate-950 mt-1">
              100%
            </div>
            <span className="text-[11px] text-emerald-700 mt-1 block font-medium">
              {successfulRepayments} loans paid on time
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
                  <span className="text-xs font-mono text-slate-500 uppercase">
                    {activeLoan ? `Loan ID: #${activeLoan.loanId}` : 'No Active Loan'}
                  </span>
                  <h2 className="text-xl font-bold text-slate-950 mt-0.5">
                    Your Current Loan
                  </h2>
                </div>
                <span className={`px-2.5 py-1 rounded text-xs font-semibold ${activeLoan ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'}`}>
                  {activeLoan ? activeLoan.status : 'Paid Off'}
                </span>
              </div>

              {activeLoan ? (
                <div className="mt-5 space-y-5">
                  <div className="grid grid-cols-3 gap-4 text-xs">
                    <div>
                      <span className="text-slate-500 block">Original Loan</span>
                      <span className="text-lg font-bold font-mono text-slate-900 mt-0.5 block">
                        ${originalPrincipalDollars.toFixed(2)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Left to Pay</span>
                      <span className="text-lg font-bold font-mono text-blue-600 mt-0.5 block">
                        ${activeBalanceDollars.toFixed(2)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Risk Score</span>
                      <span className="text-lg font-bold font-mono text-slate-900 mt-0.5 block">
                        {activeLoan.riskScore ?? 94} / 100
                      </span>
                    </div>
                  </div>

                  {activeLoan.status === 'APPROVED' ? (
                    <div className="bg-blue-50 border border-blue-200 text-blue-800 p-3.5 rounded-lg text-xs leading-relaxed">
                      <strong>Approved and Waiting for USDC Pool:</strong> Open the{' '}
                      <Link to="/lender" className="underline font-semibold">For Investors</Link> page to fund this loan with USDC. After funding, you can pay it back here.
                    </div>
                  ) : (
                    <>
                      <div>
                        <div className="flex justify-between text-xs text-slate-600 mb-1.5 font-medium">
                          <span>Payment progress</span>
                          <span>
                            ${totalRepaidDollars.toFixed(2)} paid of ${totalOwedInitial.toFixed(2)}
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2">
                          <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${progressPercent}%` }}></div>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <span className="text-xs text-slate-500">
                          Pay the full balance now to move up to the next level.
                        </span>
                        <button
                          onClick={handleRepay}
                          disabled={isRepaying}
                          className="bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-lg transition shadow-xs whitespace-nowrap disabled:opacity-50"
                        >
                          {isRepaying ? 'Paying...' : `Pay Full Balance ($${activeBalanceDollars.toFixed(2)})`}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="mt-6 text-center py-6">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-3 font-bold">
                    ✓
                  </div>
                  <h3 className="text-lg font-bold text-slate-950">All Loans Paid Off</h3>
                  <p className="text-xs text-slate-600 mt-1 max-w-sm mx-auto">
                    You owe nothing. You can apply for a new loan up to ${creditLimitDollars.toFixed(2)}.
                  </p>
                </div>
              )}

              {repaySuccess && (
                <div className="mt-4 bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-lg text-xs font-medium">
                  {repaySuccess}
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
                <span className="text-xs text-slate-500 font-mono">{pastLoans.length} Paid Loans</span>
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
                    {pastLoans.map((loan) => (
                      <tr key={loan.loanId}>
                        <td className="py-3 font-mono text-slate-600">
                          {new Date(loan.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: '2-digit',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="py-3 font-bold font-mono text-slate-900">
                          ${(loan.amount / 100).toFixed(2)}
                        </td>
                        <td className="py-3">{loan.purpose || 'Working capital stock'}</td>
                        <td className="py-3 text-right">
                          <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded font-medium">
                            Paid
                          </span>
                        </td>
                      </tr>
                    ))}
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
                    <span>Level {level} Limit: ${creditLimitDollars}.00</span>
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
                <span className="text-xs font-mono text-blue-700 font-semibold bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                  Level {level}
                </span>
              </div>

              <div className="mt-5 space-y-3 text-xs">
                {LEVEL_CATALOG.map((item) => {
                  const isCompleted = item.level < level;
                  const isCurrent = item.level === level;
                  return (
                    <div
                      key={item.level}
                      className={`flex items-center justify-between p-2.5 rounded-lg border ${
                        isCurrent
                          ? 'bg-blue-50/70 border-blue-200'
                          : isCompleted
                          ? 'bg-slate-50 border-slate-200'
                          : 'bg-white border-slate-200 opacity-65'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {isCompleted && <span className="text-emerald-700 font-bold">✓</span>}
                        {isCurrent && <span className="w-2 h-2 rounded-full bg-blue-600 inline-block"></span>}
                        {!isCompleted && !isCurrent && (
                          <span className="text-slate-400 font-mono">{item.level}</span>
                        )}
                        <span className={isCurrent ? 'font-bold text-slate-950' : 'font-medium text-slate-800'}>
                          {isCurrent ? `Level ${item.level}: Your Current Level` : item.label}
                        </span>
                      </div>
                      <span className={`font-mono ${isCurrent ? 'font-bold text-blue-700' : 'text-slate-600'}`}>
                        ${item.limit.toLocaleString('en-US')}.00
                      </span>
                    </div>
                  );
                })}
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
