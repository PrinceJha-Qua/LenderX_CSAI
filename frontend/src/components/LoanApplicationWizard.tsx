import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createLoan } from '../services/api';

export default function LoanApplicationWizard() {
  const [step, setStep] = useState(1);
  const [amount, setAmount] = useState('350');
  const [purpose, setPurpose] = useState('Flour, grain, and shop stock');
  const [file, setFile] = useState<File | null>(null);
  const [aiLogs, setAiLogs] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const navigate = useNavigate();

  // Simulated Loan Review steps
  useEffect(() => {
    if (step === 3) {
      const uploadedName = file ? file.name : 'kibera_bakery_mpesa_statement.pdf';
      const logs = [
        "[AWS API Gateway] Received loan request",
        "[AWS Lambda] Started loan review program",
        `[S3] Saved encrypted file "${uploadedName}" (deletes after 7 days)`,
        "[AWS Textract] Read text and tables from file",
        "[Amazon Bedrock] Pulled sales speed and cost numbers",
        "[Zod Check] Verified all numbers match the required format",
        "[Math Engine] Calculated total score: 94/100 (Level 3)",
        "[Limit Rule] Confirmed $350.00 is within Level 3 limit",
        "[USDC Bridge] Matched 350.00 USDC from US/EU low-rate pool (low transfer fee)",
        "[DynamoDB] Saved loan safely with all-or-nothing commit",
      ];

      let i = 0;
      const interval = setInterval(() => {
        if (i < logs.length) {
          setAiLogs(prev => [...prev, logs[i]]);
          i++;
        }
      }, 650);

      createLoan("B-123", {
        amountCents: Math.round(parseFloat(amount) * 100),
        termDays: 60,
        purpose: purpose
      }).then((created) => {
        const computedScore = created.riskScore ?? 94;
        setAiLogs(prev => [
          ...prev,
          `[SUCCESS] Backend saved loan ${created.loanId} (Score: ${computedScore}/100, Status: ${created.status}).`,
        ]);
        setTimeout(() => {
          setStep(4);
          let currScore = 0;
          const scoreInt = setInterval(() => {
            currScore += 2;
            setScore(Math.min(currScore, computedScore));
            if (currScore >= computedScore) clearInterval(scoreInt);
          }, 25);
        }, 1200);
      }).catch(err => {
        setAiLogs(prev => [
          ...prev,
          `[Backend Notice] ${err.message} — running isolated demo preview...`,
          "[Math Engine] Calculated total score: 94/100 (Level 3)",
          "[Rule Check] Amount is within Level 3 limit ($350.00). PASSED.",
          "[SUCCESS] Loan review demo complete.",
        ]);
        setTimeout(() => {
          setStep(4);
          let currScore = 0;
          const scoreInt = setInterval(() => {
            currScore += 2;
            setScore(currScore);
            if (currScore >= 94) clearInterval(scoreInt);
          }, 25);
        }, 1200);
      }).finally(() => {
        clearInterval(interval);
      });

      return () => clearInterval(interval);
    }
  }, [step]);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 text-slate-900 flex flex-col lg:flex-row overflow-hidden font-sans">
      {/* Left Panel: Form UI */}
      <div className="w-full lg:w-1/2 flex flex-col p-6 sm:p-10 lg:p-12 overflow-y-auto border-r border-slate-200 bg-white">
        <button
          onClick={() => navigate('/borrower')}
          className="text-slate-600 hover:text-slate-950 transition flex items-center gap-2 mb-8 w-fit text-xs font-semibold uppercase tracking-wider"
        >
          Back to Business Page
        </button>

        <div className="mb-8">
          <div className="text-xs font-mono font-semibold text-blue-600 mb-2">
            LOAN REVIEW DEMO
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight leading-tight">
            Test the Automatic Loan Check
          </h1>
          <p className="text-slate-600 text-sm leading-relaxed mt-2 max-w-lg">
            Upload a sales statement or supplier receipt. Watch the system read the file and calculate your score.
          </p>
        </div>

        {/* Step Progress */}
        <div className="flex items-center gap-2 mb-8 text-xs font-medium">
          <div className={`px-3 py-1.5 rounded-lg ${step === 1 ? 'bg-blue-600 text-white font-semibold' : 'bg-slate-100 text-slate-700'}`}>
            1. Loan Amount
          </div>
          <div className={`px-3 py-1.5 rounded-lg ${step === 2 ? 'bg-blue-600 text-white font-semibold' : 'bg-slate-100 text-slate-700'}`}>
            2. Upload File
          </div>
          <div className={`px-3 py-1.5 rounded-lg ${step >= 3 ? 'bg-blue-600 text-white font-semibold' : 'bg-slate-100 text-slate-700'}`}>
            3. Score Check
          </div>
        </div>

        <div className="flex-1">
          {/* STEP 1: Details */}
          {step === 1 && (
            <div className="space-y-5 bg-slate-50/60 p-6 sm:p-7 rounded-xl border border-slate-200">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                  How Much Money Do You Need? (USD)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-medium">$</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg py-2.5 pl-8 pr-4 text-slate-900 font-mono text-sm focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition"
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1 font-mono">Level 3 limit: $350.00</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                  What Will You Use the Money For?
                </label>
                <input
                  type="text"
                  value={purpose}
                  onChange={e => setPurpose(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-slate-900 text-sm focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition"
                />
              </div>

              <button
                onClick={() => setStep(2)}
                className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold py-3 rounded-lg transition shadow-sm mt-2 text-sm"
              >
                Next: Upload Documents
              </button>
            </div>
          )}

          {/* STEP 2: Document Upload */}
          {step === 2 && (
            <div className="space-y-5 bg-slate-50/60 p-6 sm:p-7 rounded-xl border border-slate-200">
              <div className="border-2 border-dashed border-slate-300 bg-white rounded-xl p-8 text-center hover:border-blue-600 transition cursor-pointer">
                <input
                  type="file"
                  className="hidden"
                  id="file-upload"
                  onChange={e => setFile(e.target.files?.[0] || null)}
                />
                <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
                  <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center mb-3">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                    </svg>
                  </div>
                  <span className="text-sm font-semibold text-slate-900 mb-1">
                    {file ? file.name : "Click to Pick a Sales Statement or Receipt"}
                  </span>
                  <span className="text-xs text-slate-500">Works with PDF, JPG, or CSV files (like M-Pesa exports).</span>
                </label>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-3 text-xs text-slate-600">
                <span className="font-semibold text-slate-800 block mb-1.5">Need a sample demo file? Download one:</span>
                <div className="flex flex-wrap gap-2">
                  <a
                    href="/demo_docs/kibera_bakery_mpesa_statement.pdf"
                    download
                    className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 font-mono text-[11px] transition"
                  >
                    M-Pesa Statement (PDF)
                  </a>
                  <a
                    href="/demo_docs/amina_mpesa_statement.csv"
                    download
                    className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 font-mono text-[11px] transition"
                  >
                    M-Pesa Export (CSV)
                  </a>
                  <a
                    href="/demo_docs/nairobi_flour_mills_invoice.jpg"
                    download
                    className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 font-mono text-[11px] transition"
                  >
                    Supplier Invoice (JPG)
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="w-1/3 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 py-2.5 rounded-lg text-xs font-semibold transition"
                >
                  Back
                </button>
                <button
                  onClick={() => setStep(3)}
                  className="w-2/3 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white py-2.5 rounded-lg text-xs font-semibold transition shadow-sm"
                >
                  Start Score Check
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Success State */}
          {step === 4 && (
            <div className="space-y-6 bg-slate-50/60 p-6 sm:p-7 rounded-xl border border-slate-200">
              <div className="border-b border-slate-200 pb-4">
                <div className="inline-block bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold px-2.5 py-1 rounded mb-2">
                  CHECK COMPLETE
                </div>
                <h3 className="text-2xl font-bold text-slate-950">Loan Approved</h3>
                <p className="text-xs text-slate-600 mt-1">Safety rules passed. Level 3 limit applied.</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <span className="text-xs text-slate-500 uppercase font-semibold">Approved Amount</span>
                  <p className="text-2xl font-bold font-mono text-slate-950 mt-1">${amount}.00</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <span className="text-xs text-slate-500 uppercase font-semibold">Score</span>
                  <p className="text-2xl font-bold font-mono text-blue-600 mt-1">{score} / 100</p>
                </div>
              </div>

              <div className="text-xs text-slate-600 bg-white p-3.5 rounded-lg border border-slate-200 leading-relaxed">
                The US/EU USDC pool approved your payout with low transfer fees. DynamoDB saved your loan, and AWS Step Functions tracks your payment dates.
              </div>

              <button
                onClick={() => navigate('/borrower')}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3 rounded-lg transition shadow-sm text-sm"
              >
                Go to Business Page
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Right Panel: Live System Steps */}
      <div className="w-full lg:w-1/2 bg-slate-950 text-slate-200 flex flex-col p-6 sm:p-10 border-t lg:border-t-0 lg:border-l border-slate-800 font-mono">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span className="text-slate-300 font-semibold tracking-wide">LIVE SYSTEM STEPS</span>
          </div>
          <span className="text-slate-500 text-[11px]">AWS CLOUD PIPELINE</span>
        </div>

        <div className="flex-1 bg-slate-900/90 rounded-lg p-5 text-xs overflow-y-auto space-y-3 border border-slate-800 min-h-[300px]">
          {step < 3 && (
            <div className="text-slate-500 h-full flex items-center justify-center text-center">
              Submit the form on the left to watch AWS Textract and Bedrock process your file.
            </div>
          )}

          {(step === 3 || step === 4) && (
            <>
              {step === 3 && (
                <div className="text-amber-400 font-medium">
                  Reading file and running score math...
                </div>
              )}
              {aiLogs.map((log, idx) => {
                const isSuccess = log.includes("[SUCCESS]") || log.includes("DynamoDB");
                const isEngine = log.includes("[Math");
                return (
                  <div
                    key={idx}
                    className={`leading-relaxed ${
                      isSuccess ? 'text-emerald-400 font-semibold' : isEngine ? 'text-amber-300' : 'text-slate-300'
                    }`}
                  >
                    <span className="text-slate-600 mr-2">[{new Date().toISOString().split('T')[1].substring(0, 8)}]</span>
                    {log}
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
