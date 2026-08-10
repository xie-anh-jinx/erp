'use server';

import {
  getBalanceSheet,
  getIncomeStatement,
  getTrialBalance,
  getGeneralLedger,
  getBukuBesar,
  getDashboardSummary,
  getCashFlowStatement,
} from '@/lib/accounting/report-engine';

export async function getBalanceSheetAction(asOf?: string) {
  const date = asOf ? new Date(asOf) : undefined;
  return getBalanceSheet(date);
}

export async function getIncomeStatementAction(startDate?: string, endDate?: string) {
  return getIncomeStatement({
    startDate: startDate ? new Date(startDate) : undefined,
    endDate: endDate ? new Date(endDate) : undefined,
  });
}

export async function getTrialBalanceAction(startDate?: string, endDate?: string) {
  return getTrialBalance({
    startDate: startDate ? new Date(startDate) : undefined,
    endDate: endDate ? new Date(endDate) : undefined,
  });
}

export async function getGeneralLedgerAction(filters: {
  startDate?: string;
  endDate?: string;
  accountCode?: string;
  limit?: number;
  offset?: number;
}) {
  return getGeneralLedger({
    startDate: filters.startDate ? new Date(filters.startDate) : undefined,
    endDate: filters.endDate ? new Date(filters.endDate) : undefined,
    accountCode: filters.accountCode,
    limit: filters.limit,
    offset: filters.offset,
  });
}

export async function getBukuBesarAction(accountCode: string, startDate?: string, endDate?: string) {
  return getBukuBesar(accountCode, {
    startDate: startDate ? new Date(startDate) : undefined,
    endDate: endDate ? new Date(endDate) : undefined,
  });
}

export async function getDashboardSummaryAction() {
  return getDashboardSummary();
}

export async function getCashFlowAction(startDate?: string, endDate?: string) {
  return getCashFlowStatement({
    startDate: startDate ? new Date(startDate) : undefined,
    endDate: endDate ? new Date(endDate) : undefined,
  });
}
