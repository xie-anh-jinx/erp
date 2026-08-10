/**
 * Report Engine — Generates all financial reports from Journal Entries
 * All reports are computed on-the-fly from JournalLine data
 */

import { prisma } from '@/lib/prisma';

export type DateRange = {
  startDate?: Date;
  endDate?: Date;
};

// ================================================================
// GENERAL LEDGER
// ================================================================
export async function getGeneralLedger(filters: {
  startDate?: Date;
  endDate?: Date;
  accountCode?: string;
  limit?: number;
  offset?: number;
}) {
  const { startDate, endDate, accountCode, limit = 50, offset = 0 } = filters;

  const where: any = {
    journalEntry: {
      status: 'POSTED',
      ...(startDate || endDate
        ? { date: { ...(startDate && { gte: startDate }), ...(endDate && { lte: endDate }) } }
        : {}),
    },
    ...(accountCode
      ? { account: { code: { startsWith: accountCode } } }
      : {}),
  };

  const [lines, total] = await Promise.all([
    prisma.journalLine.findMany({
      where,
      include: {
        account: { select: { code: true, name: true } },
        journalEntry: {
          select: {
            date: true,
            reference: true,
            description: true,
            transaction: { select: { type: true, category: true } },
          },
        },
      },
      orderBy: [{ journalEntry: { date: 'asc' } }, { id: 'asc' }],
      take: limit,
      skip: offset,
    }),
    prisma.journalLine.count({ where }),
  ]);

  return { lines, total };
}

// ================================================================
// BUKU BESAR (per account dengan running balance)
// ================================================================
export async function getBukuBesar(accountCode: string, range: DateRange = {}) {
  const account = await prisma.account.findUnique({
    where: { code: accountCode },
  });
  if (!account) throw new Error(`Account not found: ${accountCode}`);

  const lines = await prisma.journalLine.findMany({
    where: {
      accountId: account.id,
      journalEntry: {
        status: 'POSTED',
        ...(range.startDate || range.endDate
          ? {
              date: {
                ...(range.startDate && { gte: range.startDate }),
                ...(range.endDate && { lte: range.endDate }),
              },
            }
          : {}),
      },
    },
    include: {
      journalEntry: {
        select: { date: true, reference: true, description: true },
      },
    },
    orderBy: { journalEntry: { date: 'asc' } },
  });

  // Compute running balance
  let runningBalance = account.openingBalance;
  const isDebitNormal = account.normalBalance === 'DEBIT';

  const rows = lines.map((line) => {
    if (isDebitNormal) {
      runningBalance += line.debit - line.credit;
    } else {
      runningBalance += line.credit - line.debit;
    }
    return {
      date: line.journalEntry.date,
      reference: line.journalEntry.reference,
      description: line.journalEntry.description,
      debit: line.debit,
      credit: line.credit,
      balance: runningBalance,
    };
  });

  return {
    account,
    openingBalance: account.openingBalance,
    rows,
    closingBalance: runningBalance,
  };
}

// ================================================================
// NERACA SALDO (Trial Balance)
// ================================================================
export async function getTrialBalance(range: DateRange = {}) {
  const accounts = await prisma.account.findMany({
    where: { isParent: false, isActive: true },
    orderBy: { code: 'asc' },
    include: {
      journalLines: {
        where: {
          journalEntry: {
            status: 'POSTED',
            ...(range.startDate || range.endDate
              ? {
                  date: {
                    ...(range.startDate && { gte: range.startDate }),
                    ...(range.endDate && { lte: range.endDate }),
                  },
                }
              : {}),
          },
        },
        select: { debit: true, credit: true },
      },
    },
  });

  const rows = accounts.map((acc) => {
    const totalDebit = acc.journalLines.reduce((s, l) => s + l.debit, 0);
    const totalCredit = acc.journalLines.reduce((s, l) => s + l.credit, 0);
    const netDebit = totalDebit > totalCredit ? totalDebit - totalCredit : 0;
    const netCredit = totalCredit > totalDebit ? totalCredit - totalDebit : 0;

    return {
      id: acc.id,
      code: acc.code,
      name: acc.name,
      type: acc.type,
      totalDebit,
      totalCredit,
      netDebit,
      netCredit,
      hasActivity: totalDebit > 0 || totalCredit > 0,
    };
  });

  const grandTotalDebit = rows.reduce((s, r) => s + r.netDebit, 0);
  const grandTotalCredit = rows.reduce((s, r) => s + r.netCredit, 0);
  const isBalanced = Math.abs(grandTotalDebit - grandTotalCredit) < 0.01;

  return { rows, grandTotalDebit, grandTotalCredit, isBalanced };
}

// ================================================================
// NERACA (Balance Sheet)
// ================================================================
export async function getBalanceSheet(asOf?: Date) {
  const dateFilter = asOf
    ? { journalEntry: { status: 'POSTED', date: { lte: asOf } } }
    : { journalEntry: { status: 'POSTED' as const } };

  const accounts = await prisma.account.findMany({
    where: {
      isParent: false,
      isActive: true,
      type: { in: ['ASSET', 'LIABILITY', 'EQUITY'] },
    },
    orderBy: { code: 'asc' },
    include: {
      journalLines: {
        where: dateFilter,
        select: { debit: true, credit: true },
      },
    },
  });

  function calcBalance(acc: typeof accounts[0]) {
    const totalDebit = acc.journalLines.reduce((s, l) => s + l.debit, 0);
    const totalCredit = acc.journalLines.reduce((s, l) => s + l.credit, 0);
    const isDebitNormal = acc.normalBalance === 'DEBIT';
    return acc.openingBalance + (isDebitNormal ? totalDebit - totalCredit : totalCredit - totalDebit);
  }

  const assets = accounts.filter((a) => a.type === 'ASSET').map((a) => ({ ...a, balance: calcBalance(a) }));
  const liabilities = accounts.filter((a) => a.type === 'LIABILITY').map((a) => ({ ...a, balance: calcBalance(a) }));
  const equity = accounts.filter((a) => a.type === 'EQUITY').map((a) => ({ ...a, balance: calcBalance(a) }));

  const totalAssets = assets.reduce((s, a) => s + a.balance, 0);
  const totalLiabilities = liabilities.reduce((s, a) => s + a.balance, 0);
  const totalEquity = equity.reduce((s, a) => s + a.balance, 0);

  // Net income = Revenue - Expense (current period)
  const incomeStatement = await getIncomeStatement({});
  const totalLiabEquity = totalLiabilities + totalEquity + incomeStatement.netIncome;
  const isBalanced = Math.abs(totalAssets - totalLiabEquity) < 1;

  return {
    assets,
    liabilities,
    equity,
    totalAssets,
    totalLiabilities,
    totalEquity,
    netIncome: incomeStatement.netIncome,
    totalLiabEquity,
    isBalanced,
  };
}

// ================================================================
// LABA RUGI (Income Statement)
// ================================================================
export async function getIncomeStatement(range: DateRange) {
  const dateFilter =
    range.startDate || range.endDate
      ? {
          journalEntry: {
            status: 'POSTED',
            date: {
              ...(range.startDate && { gte: range.startDate }),
              ...(range.endDate && { lte: range.endDate }),
            },
          },
        }
      : { journalEntry: { status: 'POSTED' as const } };

  const accounts = await prisma.account.findMany({
    where: {
      isParent: false,
      isActive: true,
      type: { in: ['REVENUE', 'EXPENSE'] },
    },
    orderBy: { code: 'asc' },
    include: {
      journalLines: {
        where: dateFilter,
        select: { debit: true, credit: true },
      },
    },
  });

  function calcBalance(acc: typeof accounts[0]) {
    const totalDebit = acc.journalLines.reduce((s, l) => s + l.debit, 0);
    const totalCredit = acc.journalLines.reduce((s, l) => s + l.credit, 0);
    // Revenue: normal credit (credit - debit = balance)
    // Expense: normal debit (debit - credit = balance)
    return acc.normalBalance === 'CREDIT' ? totalCredit - totalDebit : totalDebit - totalCredit;
  }

  const revenueAccounts = accounts
    .filter((a) => a.type === 'REVENUE')
    .map((a) => ({ ...a, balance: calcBalance(a) }));

  const cogsAccounts = accounts
    .filter((a) => a.type === 'EXPENSE' && a.subType === 'cogs')
    .map((a) => ({ ...a, balance: calcBalance(a) }));

  const expenseAccounts = accounts
    .filter((a) => a.type === 'EXPENSE' && a.subType !== 'cogs')
    .map((a) => ({ ...a, balance: calcBalance(a) }));

  const totalRevenue = revenueAccounts.reduce((s, a) => s + a.balance, 0);
  const totalCogs = cogsAccounts.reduce((s, a) => s + a.balance, 0);
  const grossProfit = totalRevenue - totalCogs;
  const totalExpenses = expenseAccounts.reduce((s, a) => s + a.balance, 0);
  const netIncome = grossProfit - totalExpenses;

  return {
    revenues: revenueAccounts,
    cogs: cogsAccounts,
    expenses: expenseAccounts,
    totalRevenue,
    totalCogs,
    grossProfit,
    totalExpenses,
    netIncome,
  };
}

// ================================================================
// CASH FLOW STATEMENT
// ================================================================
export async function getCashFlowStatement(range: DateRange = {}) {
  const dateFilter =
    range.startDate || range.endDate
      ? {
          journalEntry: {
            status: 'POSTED',
            date: {
              ...(range.startDate && { gte: range.startDate }),
              ...(range.endDate && { lte: range.endDate }),
            },
          },
        }
      : { journalEntry: { status: 'POSTED' as const } };

  // Get all journal lines with account cash flow type
  const lines = await prisma.journalLine.findMany({
    where: dateFilter,
    include: {
      account: { select: { code: true, name: true, cashFlowType: true, normalBalance: true, type: true } },
    },
  });

  const categorize = (cfType: string | null) => {
    const items: Record<string, { name: string; code: string; amount: number }> = {};
    for (const line of lines) {
      if (line.account.cashFlowType !== cfType) continue;
      const key = line.account.code;
      if (!items[key]) {
        items[key] = { name: line.account.name, code: line.account.code, amount: 0 };
      }
      const isDebitNormal = line.account.normalBalance === 'DEBIT';
      const netEffect = isDebitNormal ? line.debit - line.credit : line.credit - line.debit;
      // For cash flow, inflows are positive, outflows negative
      // Asset accounts: increase in cash = positive
      if (line.account.type === 'ASSET') {
        // An increase in asset (debit > credit) = cash out (negative for CFO except cash itself)
        // For cash accounts specifically, we skip them
        if (line.account.code.startsWith('11')) {
          items[key].amount += line.debit - line.credit;
        }
      } else if (line.account.type === 'REVENUE') {
        items[key].amount += line.credit - line.debit;
      } else if (line.account.type === 'EXPENSE') {
        items[key].amount -= line.debit - line.credit;
      }
    }
    return Object.values(items).filter((i) => i.amount !== 0);
  };

  const operating = categorize('OPERATING');
  const investing = categorize('INVESTING');
  const financing = categorize('FINANCING');

  const netOperating = operating.reduce((s, i) => s + i.amount, 0);
  const netInvesting = investing.reduce((s, i) => s + i.amount, 0);
  const netFinancing = financing.reduce((s, i) => s + i.amount, 0);
  const netCashChange = netOperating + netInvesting + netFinancing;

  return {
    operating,
    investing,
    financing,
    netOperating,
    netInvesting,
    netFinancing,
    netCashChange,
  };
}

// ================================================================
// DASHBOARD SUMMARY
// ================================================================
export async function getDashboardSummary() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

  // Current month income statement
  const monthlyIS = await getIncomeStatement({ startDate: startOfMonth, endDate: endOfMonth });

  // Balance sheet (all time)
  const bs = await getBalanceSheet();

  // Get cash balance
  const cashAccounts = await prisma.account.findMany({
    where: { code: { in: ['1101', '1102', '1111', '1112', '1113', '1114'] } },
    include: {
      journalLines: {
        where: { journalEntry: { status: 'POSTED' } },
        select: { debit: true, credit: true },
      },
    },
  });

  const totalCash = cashAccounts.reduce((s, acc) => {
    const net = acc.journalLines.reduce((sum, l) => sum + l.debit - l.credit, 0);
    return s + acc.openingBalance + net;
  }, 0);

  // AR & AP
  const arAccount = await prisma.account.findUnique({
    where: { code: '1120' },
    include: { journalLines: { where: { journalEntry: { status: 'POSTED' } }, select: { debit: true, credit: true } } },
  });
  const apAccount = await prisma.account.findUnique({
    where: { code: '2101' },
    include: { journalLines: { where: { journalEntry: { status: 'POSTED' } }, select: { debit: true, credit: true } } },
  });

  const totalAR = arAccount
    ? arAccount.openingBalance + arAccount.journalLines.reduce((s, l) => s + l.debit - l.credit, 0)
    : 0;
  const totalAP = apAccount
    ? apAccount.openingBalance + apAccount.journalLines.reduce((s, l) => s + l.credit - l.debit, 0)
    : 0;

  // Recent transactions
  const recentTransactions = await prisma.transaction.findMany({
    orderBy: { date: 'desc' },
    take: 5,
    include: {
      journalEntries: {
        include: { lines: { include: { account: { select: { name: true } } } } },
      },
    },
  });

  // Monthly revenue for chart (last 6 months)
  const monthlyRevenue = await getMonthlyRevenue(6);

  return {
    totalCash,
    totalAR,
    totalAP,
    totalAssets: bs.totalAssets,
    totalLiabilities: bs.totalLiabilities,
    netIncome: monthlyIS.netIncome,
    totalRevenue: monthlyIS.totalRevenue,
    totalExpenses: monthlyIS.totalExpenses,
    recentTransactions,
    monthlyRevenue,
  };
}

async function getMonthlyRevenue(months: number) {
  const result = [];
  const now = new Date();

  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const start = new Date(d.getFullYear(), d.getMonth(), 1);
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);

    const monthIS = await getIncomeStatement({ startDate: start, endDate: end });
    result.push({
      month: d.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' }),
      revenue: monthIS.totalRevenue,
      expenses: monthIS.totalExpenses,
      netIncome: monthIS.netIncome,
    });
  }
  return result;
}
