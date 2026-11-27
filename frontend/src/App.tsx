import React from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import BorrowerDashboard from './components/BorrowerDashboard';
import LenderDashboard from './components/LenderDashboard';
import MainLandingPage from './components/MainLandingPage';
import LoanApplicationWizard from './components/LoanApplicationWizard';
import Manifesto from './components/Manifesto';

function GlobalNavbar() {
  const location = useLocation();

  const navLinks = [
    { to: '/', label: 'Platform' },
    { to: '/#how-it-works', label: 'How It Works', isAnchor: true },
    { to: '/borrower', label: 'Borrower Portal' },
    { to: '/lender', label: 'Investor Marketplace' },
    { to: '/manifesto', label: 'API & Specs' },
  ];

  return (
    <header className="sticky top-0 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Identity */}
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-sm">
              L
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-950">
              Lender<span className="text-blue-600">X</span>
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
            {navLinks.map((link) => {
              if (link.isAnchor) {
                return (
                  <a
                    key={link.to}
                    href={link.to}
                    className="px-3 py-1.5 rounded-md text-slate-600 hover:text-slate-950 hover:bg-slate-100/70 transition-colors"
                  >
                    {link.label}
                  </a>
                );
              }
              const isActive = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-3 py-1.5 rounded-md transition-colors ${
                    isActive
                      ? 'text-blue-600 bg-blue-50/70 font-semibold'
                      : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100/70'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right CTA Actions */}
        <div className="flex items-center gap-3">
          <a
            href="mailto:contact@lenderx.org"
            className="hidden sm:inline-flex text-xs font-medium text-slate-700 hover:text-slate-950 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors"
          >
            Contact
          </a>
          <Link
            to="/wizard"
            className="bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-lg shadow-sm transition-all"
          >
            Run Underwriting Demo
          </Link>
        </div>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <GlobalNavbar />
      <div className="w-full bg-slate-50 min-h-[calc(100vh-4rem)]">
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
