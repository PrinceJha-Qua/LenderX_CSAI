import http from 'http';
import fs from 'fs';
import path from 'path';
import { APIGatewayProxyEvent } from 'aws-lambda';

import { Loan, LoanData } from './domain/loan/Loan';
import { LoanStatus, isTerminal } from './domain/loan/LoanStatus';
import { calculateNewLevel, getCreditLimit } from './domain/credit/CreditLadder';
import { AuditRepository, Lender, LenderRepository, LoanRepository } from './domain/repositories';
import { CreateLoanService, BorrowerRepository } from './application/loans/CreateLoanService';
import { FundLoanService } from './application/funding/FundLoanService';
import { RepayLoanService } from './application/loans/RepayLoanService';
import { UnderwriteLoanService } from './application/underwriting/UnderwriteLoanService';
import { DocumentTextExtractor } from './infrastructure/ai/TextractService';
import { FeatureExtractor } from './infrastructure/ai/BedrockService';
import { UnderwritingFeatures } from './domain/underwriting/ScoringEngine';

import { makeCreateLoanHandler } from './handlers/loan/createLoan';
import { makeFundLoanHandler } from './handlers/loan/fundLoan';
import { makeRepayLoanHandler } from './handlers/loan/repayLoan';
import { makeUnderwriteLoanHandler } from './handlers/loan/underwriteLoan';
import { Cents } from './shared/Money';

interface BorrowerProfile {
  id: string;
  name: string;
  location: string;
  level: number;
  successfulRepayments: number;
}

interface LoanMeta {
  borrowerName: string;
  sector: string;
  location: string;
  purpose: string;
  tier: number;
}

interface PersistedDb {
  borrowers: Record<string, BorrowerProfile>;
  lenders: Record<string, Lender & { name: string; totalPoolCents: number }>;
  loans: Record<string, LoanData>;
  loanMeta: Record<string, LoanMeta>;
  usedIdempotencyKeys: string[];
  auditLogs: Array<{ timestamp: string; eventType: string; entityId: string; actorId: string; metadata: Record<string, unknown> }>;
}

const DB_FILE = path.resolve(__dirname, '..', '.local-db.json');

function createSeedData(): PersistedDb {
  const now = new Date();
  const daysAgo = (days: number) => new Date(now.getTime() - days * 86400000);
  const daysFromNow = (days: number) => new Date(now.getTime() + days * 86400000);

  return {
    borrowers: {
      'B-123': {
        id: 'B-123',
        name: 'Amina M. — Kibera Artisan Bakery',
        location: 'Nairobi, Kenya',
        level: 3,
        successfulRepayments: 2,
      },
      'B-KE-0941': {
        id: 'B-KE-0941',
        name: 'Kibera Artisan Bakery (Amina M.)',
        location: 'Nairobi, Kenya',
        level: 3,
        successfulRepayments: 2,
      },
      'B-KE-0942': {
        id: 'B-KE-0942',
        name: 'Sun-Agri Solar Group',
        location: 'Kisumu, Kenya',
        level: 4,
        successfulRepayments: 3,
      },
      'B-RW-0943': {
        id: 'B-RW-0943',
        name: 'Dukore Neza Craft Group',
        location: 'Kigali, Rwanda',
        level: 3,
        successfulRepayments: 2,
      },
      'B-KE-0944': {
        id: 'B-KE-0944',
        name: 'Meru Dairy Hub',
        location: 'Meru, Kenya',
        level: 2,
        successfulRepayments: 1,
      },
      'B-KE-0945': {
        id: 'B-KE-0945',
        name: 'Nyanza Milling Co.',
        location: 'Homa Bay, Kenya',
        level: 3,
        successfulRepayments: 2,
      },
    },
    lenders: {
      'LEND-123': {
        id: 'LEND-123',
        name: 'US & EU USDC Pool',
        totalPoolCents: 2500000,
        balance: 655000 as Cents,
      },
    },
    loans: {
      // Borrower B-123 active loan ($150 original, $30 paid, $120 left)
      'FAC-2024-0412': {
        loanId: 'FAC-2024-0412',
        borrowerId: 'B-123',
        lenderId: 'LEND-123',
        amount: 15000 as Cents,
        termDays: 60,
        interestRate: 0.15,
        status: LoanStatus.REPAYING,
        riskScore: 94,
        totalRepaid: 3000 as Cents,
        remainingBalance: 12000 as Cents,
        createdAt: daysAgo(18),
        dueDate: daysFromNow(42),
        fundedAt: daysAgo(18),
        disbursedAt: daysAgo(18),
        completedAt: null,
      },
      // Borrower B-123 historical completed cycles
      'FAC-2024-0210': {
        loanId: 'FAC-2024-0210',
        borrowerId: 'B-123',
        lenderId: 'LEND-123',
        amount: 15000 as Cents,
        termDays: 45,
        interestRate: 0.15,
        status: LoanStatus.COMPLETED,
        riskScore: 91,
        totalRepaid: 17250 as Cents,
        remainingBalance: 0 as Cents,
        createdAt: daysAgo(90),
        dueDate: daysAgo(45),
        fundedAt: daysAgo(90),
        disbursedAt: daysAgo(90),
        completedAt: daysAgo(48),
      },
      'FAC-2023-1202': {
        loanId: 'FAC-2023-1202',
        borrowerId: 'B-123',
        lenderId: 'LEND-123',
        amount: 5000 as Cents,
        termDays: 30,
        interestRate: 0.15,
        status: LoanStatus.COMPLETED,
        riskScore: 88,
        totalRepaid: 5750 as Cents,
        remainingBalance: 0 as Cents,
        createdAt: daysAgo(150),
        dueDate: daysAgo(120),
        fundedAt: daysAgo(150),
        disbursedAt: daysAgo(150),
        completedAt: daysAgo(122),
      },
      // Investor Marketplace APPROVED loans ready for USDC funding
      'L-2024-0941': {
        loanId: 'L-2024-0941',
        borrowerId: 'B-KE-0941',
        lenderId: null,
        amount: 25000 as Cents,
        termDays: 60,
        interestRate: 0.15,
        status: LoanStatus.APPROVED,
        riskScore: 94,
        totalRepaid: 0 as Cents,
        remainingBalance: 28750 as Cents,
        createdAt: daysAgo(1),
        dueDate: null,
        fundedAt: null,
        disbursedAt: null,
        completedAt: null,
      },
      'L-2024-0942': {
        loanId: 'L-2024-0942',
        borrowerId: 'B-KE-0942',
        lenderId: null,
        amount: 75000 as Cents,
        termDays: 90,
        interestRate: 0.15,
        status: LoanStatus.APPROVED,
        riskScore: 88,
        totalRepaid: 0 as Cents,
        remainingBalance: 86250 as Cents,
        createdAt: daysAgo(1),
        dueDate: null,
        fundedAt: null,
        disbursedAt: null,
        completedAt: null,
      },
      'L-2024-0943': {
        loanId: 'L-2024-0943',
        borrowerId: 'B-RW-0943',
        lenderId: null,
        amount: 35000 as Cents,
        termDays: 60,
        interestRate: 0.15,
        status: LoanStatus.APPROVED,
        riskScore: 91,
        totalRepaid: 0 as Cents,
        remainingBalance: 40250 as Cents,
        createdAt: daysAgo(2),
        dueDate: null,
        fundedAt: null,
        disbursedAt: null,
        completedAt: null,
      },
      'L-2024-0944': {
        loanId: 'L-2024-0944',
        borrowerId: 'B-KE-0944',
        lenderId: null,
        amount: 15000 as Cents,
        termDays: 45,
        interestRate: 0.15,
        status: LoanStatus.APPROVED,
        riskScore: 82,
        totalRepaid: 0 as Cents,
        remainingBalance: 17250 as Cents,
        createdAt: daysAgo(2),
        dueDate: null,
        fundedAt: null,
        disbursedAt: null,
        completedAt: null,
      },
      'L-2024-0945': {
        loanId: 'L-2024-0945',
        borrowerId: 'B-KE-0945',
        lenderId: null,
        amount: 50000 as Cents,
        termDays: 60,
        interestRate: 0.15,
        status: LoanStatus.APPROVED,
        riskScore: 86,
        totalRepaid: 0 as Cents,
        remainingBalance: 57500 as Cents,
        createdAt: daysAgo(3),
        dueDate: null,
        fundedAt: null,
        disbursedAt: null,
        completedAt: null,
      },
    },
    loanMeta: {
      'FAC-2024-0412': {
        borrowerName: 'Amina M. — Kibera Artisan Bakery',
        sector: 'Food Shop and Grain',
        location: 'Nairobi, Kenya',
        purpose: 'Flour and grain stock',
        tier: 3,
      },
      'FAC-2024-0210': {
        borrowerName: 'Amina M. — Kibera Artisan Bakery',
        sector: 'Food Shop and Grain',
        location: 'Nairobi, Kenya',
        purpose: 'Packaging bags and yeast',
        tier: 2,
      },
      'FAC-2023-1202': {
        borrowerName: 'Amina M. — Kibera Artisan Bakery',
        sector: 'Food Shop and Grain',
        location: 'Nairobi, Kenya',
        purpose: 'First stock purchase',
        tier: 1,
      },
      'L-2024-0941': {
        borrowerName: 'Kibera Artisan Bakery (Amina M.)',
        sector: 'Food Shop and Grain',
        location: 'Nairobi, Kenya',
        purpose: 'Buy bulk flour and add grain storage',
        tier: 3,
      },
      'L-2024-0942': {
        borrowerName: 'Sun-Agri Solar Group',
        sector: 'Solar Water Pumps',
        location: 'Kisumu, Kenya',
        purpose: 'Replace shared solar water pump',
        tier: 4,
      },
      'L-2024-0943': {
        borrowerName: 'Dukore Neza Craft Group',
        sector: 'Cloth and Crafts',
        location: 'Kigali, Rwanda',
        purpose: 'Buy dyed cotton yarn in bulk',
        tier: 3,
      },
      'L-2024-0944': {
        borrowerName: 'Meru Dairy Hub',
        sector: 'Milk Cold Storage',
        location: 'Meru, Kenya',
        purpose: 'Buy milk cooling tank',
        tier: 2,
      },
      'L-2024-0945': {
        borrowerName: 'Nyanza Milling Co.',
        sector: 'Clean Power Grain Mill',
        location: 'Homa Bay, Kenya',
        purpose: 'Buy backup battery for grain mill',
        tier: 3,
      },
    },
    usedIdempotencyKeys: [],
    auditLogs: [],
  };
}

function hydrateLoanData(raw: LoanData): LoanData {
  return {
    ...raw,
    createdAt: new Date(raw.createdAt),
    dueDate: raw.dueDate ? new Date(raw.dueDate) : null,
    fundedAt: raw.fundedAt ? new Date(raw.fundedAt) : null,
    disbursedAt: raw.disbursedAt ? new Date(raw.disbursedAt) : null,
    completedAt: raw.completedAt ? new Date(raw.completedAt) : null,
  };
}

function loadDb(): PersistedDb {
  try {
    if (fs.existsSync(DB_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8')) as PersistedDb;
      for (const id of Object.keys(parsed.loans)) {
        parsed.loans[id] = hydrateLoanData(parsed.loans[id]);
      }
      return parsed;
    }
  } catch (err) {
    console.warn('[LocalDB] Could not load persisted file, initializing fresh seed:', err);
  }
  const seeded = createSeedData();
  saveDb(seeded);
  return seeded;
}

function saveDb(state: PersistedDb): void {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf-8');
  } catch (err) {
    console.warn('[LocalDB] Failed to write DB file:', err);
  }
}

let db = loadDb();

// Implementations of the domain repositories backed by local DB state
const localLoanRepo: LoanRepository = {
  async getById(id: string): Promise<Loan | null> {
    const data = db.loans[id];
    return data ? Loan.fromSnapshot(hydrateLoanData(data)) : null;
  },

  async save(loan: Loan): Promise<void> {
    const snap = loan.snapshot();
    db.loans[snap.loanId] = { ...snap };
    if (!db.loanMeta[snap.loanId]) {
      const borrower = db.borrowers[snap.borrowerId];
      db.loanMeta[snap.loanId] = {
        borrowerName: borrower?.name || snap.borrowerId,
        sector: 'Small Business Trade',
        location: borrower?.location || 'Nairobi, Kenya',
        purpose: 'Working capital stock',
        tier: borrower?.level || 1,
      };
    }
    saveDb(db);
  },

  async fundLoanTx(loan: Loan, lenderId: string, idempotencyKey: string): Promise<void> {
    if (db.usedIdempotencyKeys.includes(idempotencyKey)) {
      return;
    }
    const lender = db.lenders[lenderId];
    if (!lender || lender.balance < loan.amount) {
      throw new Error('Insufficient lender pool balance');
    }
    lender.balance = (lender.balance - loan.amount) as Cents;
    const snap = loan.snapshot();
    db.loans[snap.loanId] = { ...snap };
    db.usedIdempotencyKeys.push(idempotencyKey);
    saveDb(db);
  },

  async repayLoanTx(loan: Loan, idempotencyKey: string): Promise<void> {
    if (db.usedIdempotencyKeys.includes(idempotencyKey)) {
      return;
    }
    const snap = loan.snapshot();
    db.loans[snap.loanId] = { ...snap };
    db.usedIdempotencyKeys.push(idempotencyKey);

    if (snap.status === LoanStatus.COMPLETED) {
      const borrower = db.borrowers[snap.borrowerId];
      if (borrower) {
        borrower.successfulRepayments += 1;
        borrower.level = calculateNewLevel(borrower.level, borrower.successfulRepayments, false);
      }
      if (snap.lenderId && db.lenders[snap.lenderId]) {
        db.lenders[snap.lenderId].balance = (db.lenders[snap.lenderId].balance + snap.amount) as Cents;
      }
    }
    saveDb(db);
  },
};

const localBorrowerRepo: BorrowerRepository = {
  async getLevel(borrowerId: string): Promise<number> {
    return db.borrowers[borrowerId]?.level ?? 3;
  },
  async getActiveLoanCount(borrowerId: string): Promise<number> {
    return Object.values(db.loans).filter(
      (loan) => loan.borrowerId === borrowerId && !isTerminal(loan.status),
    ).length;
  },
};

const localLenderRepo: LenderRepository = {
  async getById(id: string): Promise<Lender | null> {
    return db.lenders[id] || null;
  },
};

const localAuditRepo: AuditRepository = {
  async record(event): Promise<void> {
    db.auditLogs.push({
      timestamp: new Date().toISOString(),
      ...event,
    });
    saveDb(db);
  },
};

const localTextExtractor: DocumentTextExtractor = {
  async extractText(_bucket: string, key: string): Promise<string> {
    return `M-PESA STATEMENT KEY=${key} MONTHLY_REVENUE=4260 TX_COUNT=412 SUPPLIER=Nairobi_Flour_Mills`;
  },
};

const localFeatureExtractor: FeatureExtractor = {
  async extractFeatures(): Promise<UnderwritingFeatures> {
    return {
      monthlyRevenue: 4260,
      revenueVolatility: 0.12,
      transactionCount: 412,
      previousLoans: 2,
      previousDefaults: 0,
      debtToIncome: 0.18,
      cashFlowScore: 92,
    };
  },
};

// Wire the REAL domain/application services and Lambda handlers
const createLoanService = new CreateLoanService(localLoanRepo, localBorrowerRepo);
const fundLoanService = new FundLoanService(localLoanRepo, localLenderRepo, localAuditRepo);
const repayLoanService = new RepayLoanService(localLoanRepo, localAuditRepo);
const underwriteLoanService = new UnderwriteLoanService(
  localLoanRepo,
  localBorrowerRepo,
  localTextExtractor,
  localFeatureExtractor,
);

const createLoanHandler = makeCreateLoanHandler(createLoanService);
const fundLoanHandler = makeFundLoanHandler(fundLoanService);
const repayLoanHandler = makeRepayLoanHandler(repayLoanService);
const underwriteLoanHandler = makeUnderwriteLoanHandler(underwriteLoanService);

function buildProxyEvent(
  req: http.IncomingMessage,
  body: string,
  role: 'BORROWER' | 'LENDER' | null,
  userId: string | null,
): APIGatewayProxyEvent {
  return {
    body,
    headers: req.headers as Record<string, string>,
    multiValueHeaders: {},
    httpMethod: req.method || 'GET',
    isBase64Encoded: false,
    path: req.url || '/',
    pathParameters: null,
    queryStringParameters: null,
    multiValueQueryStringParameters: null,
    stageVariables: null,
    resource: '/',
    requestContext: {
      accountId: 'local',
      apiId: 'local',
      authorizer:
        role && userId
          ? {
              claims: {
                sub: userId,
                'cognito:groups': role,
              },
            }
          : undefined,
      protocol: 'HTTP/1.1',
      httpMethod: req.method || 'GET',
      identity: {} as any,
      path: req.url || '/',
      stage: 'local',
      requestId: `req-${Date.now()}`,
      requestTimeEpoch: Date.now(),
      resourceId: 'local',
      resourcePath: '/',
    },
  };
}

function sendJson(res: http.ServerResponse, statusCode: number, data: unknown): void {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, x-borrower-id, x-lender-id',
  });
  res.end(typeof data === 'string' ? data : JSON.stringify(data));
}

function readRequestBody(req: http.IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk) => chunks.push(chunk as Buffer));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')));
    req.on('error', reject);
  });
}

const PORT = Number(process.env.PORT || 4000);

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, x-borrower-id, x-lender-id',
    });
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url || '/', `http://localhost:${PORT}`);
  const pathname = parsedUrl.pathname;

  try {
    if (req.method === 'GET' && pathname === '/health') {
      sendJson(res, 200, {
        ok: true,
        service: 'lenderx-local-backend',
        loansCount: Object.keys(db.loans).length,
      });
      return;
    }

    if (req.method === 'GET' && pathname.startsWith('/borrower/')) {
      const borrowerId = decodeURIComponent(pathname.replace('/borrower/', ''));
      const borrower = db.borrowers[borrowerId];
      if (!borrower) {
        sendJson(res, 404, { error: 'NOT_FOUND', message: 'Borrower not found' });
        return;
      }
      const borrowerLoans = Object.values(db.loans)
        .filter((l) => l.borrowerId === borrowerId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .map((l) => ({
          ...l,
          purpose: db.loanMeta[l.loanId]?.purpose || 'Working capital',
        }));

      const activeLoan = borrowerLoans.find((l) => !isTerminal(l.status)) || null;
      const pastLoans = borrowerLoans.filter((l) => l.status === LoanStatus.COMPLETED);

      sendJson(res, 200, {
        borrower,
        creditLimitCents: getCreditLimit(borrower.level),
        activeLoan,
        pastLoans,
      });
      return;
    }

    if (req.method === 'GET' && pathname.startsWith('/lender/')) {
      const lenderId = decodeURIComponent(pathname.replace('/lender/', ''));
      const lender = db.lenders[lenderId];
      if (!lender) {
        sendJson(res, 404, { error: 'NOT_FOUND', message: 'Lender pool not found' });
        return;
      }

      const marketplaceLoans = Object.values(db.loans)
        .filter((l) => l.status === LoanStatus.APPROVED || (l.lenderId === lenderId && l.loanId.startsWith('L-')))
        .map((l) => {
          const meta = db.loanMeta[l.loanId] || {
            borrowerName: l.borrowerId,
            sector: 'Small Business Trade',
            location: 'Kenya',
            purpose: 'Working capital',
            tier: 3,
          };
          return {
            id: l.loanId,
            borrower: meta.borrowerName,
            sector: meta.sector,
            location: meta.location,
            amount: Math.round(l.amount / 100),
            amountCents: l.amount,
            termDays: l.termDays,
            riskScore: l.riskScore ?? 85,
            tier: meta.tier,
            purpose: meta.purpose,
            funded: l.status !== LoanStatus.APPROVED,
            status: l.status,
          };
        });

      const deployedCents = lender.totalPoolCents - lender.balance;

      sendJson(res, 200, {
        lender,
        totalPoolCents: lender.totalPoolCents,
        deployedCents,
        availableCents: lender.balance,
        marketplaceLoans,
      });
      return;
    }

    if (req.method === 'POST' && pathname === '/loans') {
      const body = await readRequestBody(req);
      const parsedBody = JSON.parse(body || '{}');
      const borrowerId = (req.headers['x-borrower-id'] as string) || 'B-123';
      const event = buildProxyEvent(req, body, 'BORROWER', borrowerId);
      const result = await createLoanHandler(event);

      if (result.statusCode === 201 && result.body) {
        const created = JSON.parse(result.body) as LoanData;
        const borrower = db.borrowers[borrowerId];
        db.loanMeta[created.loanId] = {
          borrowerName: borrower?.name || borrowerId,
          sector: 'Food Shop and Grain',
          location: borrower?.location || 'Nairobi, Kenya',
          purpose: parsedBody.purpose || 'Working capital stock',
          tier: borrower?.level || 3,
        };

        // Run real UnderwriteLoanService with ScoringEngine so the loan transitions REQUESTED -> UNDERWRITING -> APPROVED
        await underwriteLoanService.execute(created.loanId, 'local-uploads', 'mpesa-statement.csv');
        const updated = await localLoanRepo.getById(created.loanId);
        saveDb(db);
        sendJson(res, 201, updated ? updated.snapshot() : created);
        return;
      }

      sendJson(res, result.statusCode, result.body);
      return;
    }

    if (req.method === 'POST' && pathname === '/loans/underwrite') {
      const body = await readRequestBody(req);
      const event = buildProxyEvent(req, body, 'BORROWER', (req.headers['x-borrower-id'] as string) || 'B-123');
      const result = await underwriteLoanHandler(event);
      sendJson(res, result.statusCode, result.body);
      return;
    }

    if (req.method === 'POST' && pathname === '/loans/fund') {
      const body = await readRequestBody(req);
      const lenderId = (req.headers['x-lender-id'] as string) || 'LEND-123';
      const event = buildProxyEvent(req, body, 'LENDER', lenderId);
      const result = await fundLoanHandler(event);
      sendJson(res, result.statusCode, result.body);
      return;
    }

    if (req.method === 'POST' && pathname === '/loans/repay') {
      const body = await readRequestBody(req);
      const borrowerId = (req.headers['x-borrower-id'] as string) || 'B-123';
      const event = buildProxyEvent(req, body, 'BORROWER', borrowerId);
      const result = await repayLoanHandler(event);
      if (result.statusCode === 200) {
        const borrower = db.borrowers[borrowerId];
        sendJson(res, 200, {
          success: true,
          message: 'Repayment processed',
          borrower,
          creditLimitCents: borrower ? getCreditLimit(borrower.level) : 35000,
        });
        return;
      }
      sendJson(res, result.statusCode, result.body);
      return;
    }

    if (req.method === 'POST' && pathname === '/demo/reset') {
      db = createSeedData();
      saveDb(db);
      sendJson(res, 200, { ok: true, message: 'Demo state reset to defaults' });
      return;
    }

    sendJson(res, 404, { error: 'NOT_FOUND', message: `Route ${req.method} ${pathname} not found` });
  } catch (err) {
    console.error('[LocalServer Error]', err);
    sendJson(res, 500, {
      error: 'INTERNAL_SERVER_ERROR',
      message: err instanceof Error ? err.message : 'Unknown error',
    });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[LenderX Local Backend] Running on http://localhost:${PORT}`);
});
