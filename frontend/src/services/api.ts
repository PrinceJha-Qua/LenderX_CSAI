// LenderX API Service

const rawUrl =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV
    ? 'http://localhost:4000'
    : 'https://gvdry8hj4c.execute-api.ap-south-1.amazonaws.com/prod');
const API_BASE_URL = rawUrl.endsWith('/') ? rawUrl.slice(0, -1) : rawUrl;

export interface CreateLoanRequest {
  amountCents: number; // Backend requires integer cents
  termDays: number;
  purpose: string;
}

export interface FundLoanRequest {
  loanId: string;
}

export interface RepayLoanRequest {
  loanId: string;
  amountCents: number; // Backend requires integer cents
}

export interface BackendLoanSnapshot {
  loanId: string;
  borrowerId: string;
  lenderId: string | null;
  amount: number;
  termDays: number;
  interestRate: number;
  status: string;
  riskScore: number | null;
  totalRepaid: number;
  remainingBalance: number;
  createdAt: string;
  dueDate: string | null;
  purpose?: string;
}

export interface BorrowerStateResponse {
  borrower: {
    id: string;
    name: string;
    location: string;
    level: number;
    successfulRepayments: number;
  };
  creditLimitCents: number;
  activeLoan: BackendLoanSnapshot | null;
  pastLoans: BackendLoanSnapshot[];
}

export interface MarketplaceLoanItem {
  id: string;
  borrower: string;
  sector: string;
  location: string;
  amount: number;
  amountCents: number;
  termDays: number;
  riskScore: number;
  tier: number;
  purpose: string;
  funded: boolean;
  status: string;
}

export interface LenderStateResponse {
  lender: {
    id: string;
    name: string;
    totalPoolCents: number;
    balance: number;
  };
  totalPoolCents: number;
  deployedCents: number;
  availableCents: number;
  marketplaceLoans: MarketplaceLoanItem[];
}

function makeUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) =>
    (Number(c) ^ (Math.random() * 16) >> (Number(c) / 4)).toString(16),
  );
}

async function fetchApi<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || data.error || 'API request failed');
    }

    return data as T;
  } catch (error) {
    console.error(`[API Error] ${endpoint}:`, error);
    throw error;
  }
}

export async function checkBackendHealth(): Promise<{ ok: boolean }> {
  return fetchApi('/health', { method: 'GET' });
}

export async function getBorrowerState(borrowerId: string): Promise<BorrowerStateResponse> {
  return fetchApi<BorrowerStateResponse>(`/borrower/${encodeURIComponent(borrowerId)}`, {
    method: 'GET',
  });
}

export async function getLenderState(lenderId: string): Promise<LenderStateResponse> {
  return fetchApi<LenderStateResponse>(`/lender/${encodeURIComponent(lenderId)}`, {
    method: 'GET',
  });
}

export async function createLoan(borrowerId: string, payload: CreateLoanRequest): Promise<BackendLoanSnapshot> {
  return fetchApi<BackendLoanSnapshot>('/loans', {
    method: 'POST',
    headers: {
      'x-borrower-id': borrowerId,
    },
    body: JSON.stringify({
      amount: payload.amountCents,
      termDays: payload.termDays,
      purpose: payload.purpose,
    }),
  });
}

export async function repayLoan(borrowerId: string, payload: RepayLoanRequest) {
  return fetchApi('/loans/repay', {
    method: 'POST',
    headers: {
      'x-borrower-id': borrowerId,
    },
    body: JSON.stringify({
      loanId: payload.loanId,
      amount: payload.amountCents,
      idempotencyKey: makeUuid(),
    }),
  });
}

export async function fundLoan(lenderId: string, payload: FundLoanRequest) {
  return fetchApi('/loans/fund', {
    method: 'POST',
    headers: {
      'x-lender-id': lenderId,
    },
    body: JSON.stringify({
      loanId: payload.loanId,
      idempotencyKey: makeUuid(),
    }),
  });
}

export async function resetDemoData() {
  return fetchApi('/demo/reset', { method: 'POST' });
}
