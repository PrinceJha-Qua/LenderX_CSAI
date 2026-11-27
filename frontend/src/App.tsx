import React from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation, useSearchParams } from 'react-router-dom';
import BorrowerDashboard from './components/BorrowerDashboard';
import LenderDashboard from './components/LenderDashboard';
import MainLandingPage from './components/MainLandingPage';
import LoanApplicationWizard from './components/LoanApplicationWizard';
import Manifesto from './components/Manifesto';

function GlobalNavbar() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const isBorrower = location.pathname === '/borrower';
  const activeTab = searchParams.get('tab') || 'Overview';

  const borrowerTabs = [
    { id: 'Overview', label: 'Overview' },
    { id: 'Facilities', label: 'Credit Facilities' },
    { id: 'Documents', label: 'Business Documents' },
    { id: 'Network', label: 'Merchant Network' },
    { id: 'Support', label: 'Programme Support' }
  ];

  return (
    <header className="sticky top-0 w-full bg-[#F9F6F0]/95 backdrop-blur-md border-b border-[#E8E2D5] z-[9999] transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        {/* Left: Brand Identity matching the screenshot */}
        <div className="flex items-center gap-4 sm:gap-6 flex-shrink-0">
          <Link to="/" className="flex items-center group">
            <span className="font-serif text-2xl font-bold tracking-tight text-stone-900">
              Lender<span className="text-[#96371A]">X</span>
            </span>
          </Link>
          
          <span className="text-stone-300 font-light select-none text-xl hidden sm:inline">|</span>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm">
            <Link
              to="/"
              className={`transition-all pb-0.5 ${
                location.pathname === '/'
                  ? 'text-stone-900 font-semibold border-b-2 border-[#96371A]'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Platform
            </Link>
            <a
              href="/#how-it-works"
              className="text-stone-600 hover:text-stone-900 pb-0.5 transition-all"
            >
              How it works
            </a>
            <Link
              to="/borrower"
              className={`transition-all pb-0.5 ${
                location.pathname === '/borrower'
                  ? 'text-stone-900 font-semibold border-b-2 border-[#96371A]'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              For businesses
            </Link>
            <Link
              to="/lender"
              className={`transition-all pb-0.5 ${
                location.pathname === '/lender'
                  ? 'text-stone-900 font-semibold border-b-2 border-[#96371A]'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              For investors
            </Link>
            <Link
              to="/manifesto"
              className={`transition-all pb-0.5 ${
                location.pathname === '/manifesto'
                  ? 'text-stone-900 font-semibold border-b-2 border-[#96371A]'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Docs
            </Link>
          </nav>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <Link
            to="/wizard"
            className="text-xs md:text-sm font-medium text-stone-700 bg-white/90 hover:bg-white border border-stone-300 px-3.5 py-1.5 rounded-md transition shadow-2xs"
          >
            Run Demo
          </Link>
          <a
            href="mailto:contact@lenderx.org"
            className="bg-[#8B3319] hover:bg-[#742B14] text-white text-xs md:text-sm font-medium px-4 py-2 rounded-md transition shadow-xs flex items-center gap-1.5"
          >
            <span>Get in touch</span>
            <span className="text-white/80">→</span>
          </a>
        </div>
      </div>

      {/* Sub-bar for Borrower Portal Navigation when on /borrower */}
      {isBorrower && (
        <div className="bg-[#F3EFE6] border-t border-[#E8E2D5] px-4 sm:px-6 py-1.5">
          <div className="max-w-7xl mx-auto flex items-center gap-2 overflow-x-auto">
            <span className="text-xs font-serif italic text-stone-500 mr-2 whitespace-nowrap">Portal:</span>
            {borrowerTabs.map(tab => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSearchParams({ tab: tab.id })}
                  className={`px-3 py-1 rounded text-xs font-medium whitespace-nowrap transition cursor-pointer ${
                    isActive
                      ? 'bg-white text-stone-900 shadow-2xs border border-stone-200 font-semibold'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-white/50'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      {/* Unified Global Navbar with route awareness */}
      <GlobalNavbar />

      {/* Main Content Router */}
      <div className="w-full bg-slate-50 min-h-screen">
        <Routes>
          <Route path="/" element={<MainLandingPage />} />
          <Route path="/borrower" element={<BorrowerDashboard />} />
          <Route path="/lender" element={<LenderDashboard />} />
          <Route path="/wizard" element={<LoanApplicationWizard />} />
          <Route path="/manifesto" element={<Manifesto />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
