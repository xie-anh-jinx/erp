/**
 * Journal Engine — Auto-Journal dari input transaksi user-friendly
 * Setiap jenis transaksi otomatis menghasilkan double-entry journal
 */

import { prisma } from '@/lib/prisma';

export type TransactionInput = {
  date: Date;
  type: string;
  category?: string;
  reference?: string;
  description: string;
  totalAmount: number;
  customerId?: string;
  vendorId?: string;
  departmentId?: string;
  projectId?: string;
  notes?: string;
  // For manual journal override
  manualLines?: Array<{
    accountCode: string;
    debit: number;
    credit: number;
    description?: string;
  }>;
  // For tax
  taxCode?: string;
};

type JournalLineInput = {
  accountId: string;
  debit: number;
  credit: number;
  description?: string;
};

/**
 * Get account ID by code, throw if not found
 */
async function getAccountId(code: string): Promise<string> {
  const account = await prisma.account.findUnique({ where: { code } });
  if (!account) throw new Error(`Account not found: code=${code}`);
  return account.id;
}

/**
 * Generate journal lines based on transaction type
 * Returns array of { accountId, debit, credit }
 */
async function generateJournalLines(input: TransactionInput): Promise<JournalLineInput[]> {
  const { type, category, totalAmount } = input;

  // If manual lines provided, resolve accountId from code
  if (input.manualLines && input.manualLines.length > 0) {
    return Promise.all(
      input.manualLines.map(async (line) => ({
        accountId: await getAccountId(line.accountCode),
        debit: line.debit,
        credit: line.credit,
        description: line.description,
      }))
    );
  }

  // --- Auto-journal templates ---
  switch (type) {
    case 'SALE': {
      // Revenue comes in — Dr. Cash/AR, Cr. Revenue
      const cashId = await getAccountId('1101');
      const bankBCAId = await getAccountId('1111');
      const arId = await getAccountId('1120');
      const serviceRevId = await getAccountId('4101');
      const goodsRevId = await getAccountId('4102');
      const projectRevId = await getAccountId('4103');

      const cpoRevId = await getAccountId('4104');

      const revenueId =
        category === 'goods' ? goodsRevId :
        category === 'project' ? projectRevId :
        category === 'cpo' ? cpoRevId :
        serviceRevId;

      const debitAccountId =
        category === 'credit' ? arId :
        category === 'bank' ? bankBCAId :
        cashId;

      return [
        { accountId: debitAccountId, debit: totalAmount, credit: 0, description: input.description },
        { accountId: revenueId, debit: 0, credit: totalAmount, description: input.description },
      ];
    }

    case 'PURCHASE': {
      // Asset/Expense purchased — Dr. Asset/Expense, Cr. Cash/AP
      const cashId = await getAccountId('1101');
      const apId = await getAccountId('2101');
      const inventoryId = await getAccountId('1130');
      const computerEquipId = await getAccountId('1241');
      const vehicleId = await getAccountId('1231');
      const equipmentId = await getAccountId('1221');

      const creditAccountId = category === 'credit' ? apId : cashId;

      let debitAccountId = inventoryId;
      if (category === 'computer' || category === 'laptop') debitAccountId = computerEquipId;
      else if (category === 'vehicle') debitAccountId = vehicleId;
      else if (category === 'equipment') debitAccountId = equipmentId;

      return [
        { accountId: debitAccountId, debit: totalAmount, credit: 0, description: input.description },
        { accountId: creditAccountId, debit: 0, credit: totalAmount, description: input.description },
      ];
    }

    case 'EXPENSE': {
      // Operating expense — Dr. Expense, Cr. Cash
      const cashId = await getAccountId('1101');
      const bankId = await getAccountId('1111');

      const expenseMap: Record<string, string> = {
        electricity: '6202',
        internet: '6203',
        atk: '6204',
        fuel: '6301',
        rent: '6201',
        maintenance: '6302',
        insurance: '6304',
        travel: '6305',
        marketing: '6401',
        bank_fee: '6502',
        representation: '6306',
        other: '6204',
      };

      const expenseCode = expenseMap[category || 'other'] || '6204';
      const expenseId = await getAccountId(expenseCode);
      const creditId = category?.startsWith('bank') ? bankId : cashId;

      return [
        { accountId: expenseId, debit: totalAmount, credit: 0, description: input.description },
        { accountId: creditId, debit: 0, credit: totalAmount, description: input.description },
      ];
    }

    case 'SALARY': {
      // Payroll — Dr. Salary Expense, Cr. Cash
      const cashId = await getAccountId('1101');
      const bankId = await getAccountId('1111');
      const salaryExpId = await getAccountId('6101');
      const creditId = category === 'bank' ? bankId : cashId;

      return [
        { accountId: salaryExpId, debit: totalAmount, credit: 0, description: input.description },
        { accountId: creditId, debit: 0, credit: totalAmount, description: input.description },
      ];
    }

    case 'TRANSFER_BANK_TO_CASH': {
      // Bank → Kas
      const cashId = await getAccountId('1101');
      const bankId = await getAccountId('1111');
      return [
        { accountId: cashId, debit: totalAmount, credit: 0, description: input.description },
        { accountId: bankId, debit: 0, credit: totalAmount, description: input.description },
      ];
    }

    case 'TRANSFER_CASH_TO_BANK': {
      // Kas → Bank
      const cashId = await getAccountId('1101');
      const bankId = await getAccountId('1111');
      return [
        { accountId: bankId, debit: totalAmount, credit: 0, description: input.description },
        { accountId: cashId, debit: 0, credit: totalAmount, description: input.description },
      ];
    }

    case 'DEPRECIATION': {
      // Penyusutan — Dr. Beban Penyusutan, Cr. Akumulasi Penyusutan
      const depExpId = await getAccountId('6303');
      const accDepMap: Record<string, string> = {
        building: '1213',
        equipment: '1222',
        vehicle: '1232',
        computer: '1242',
        inventory: '1252',
      };
      const accDepCode = accDepMap[category || 'equipment'] || '1222';
      const accDepId = await getAccountId(accDepCode);

      return [
        { accountId: depExpId, debit: totalAmount, credit: 0, description: input.description },
        { accountId: accDepId, debit: 0, credit: totalAmount, description: input.description },
      ];
    }

    case 'RECEIVE_PAYMENT': {
      // Terima pembayaran piutang — Dr. Cash/Bank, Cr. AR
      const cashId = await getAccountId('1101');
      const bankId = await getAccountId('1111');
      const arId = await getAccountId('1120');
      const debitId = category === 'bank' ? bankId : cashId;

      return [
        { accountId: debitId, debit: totalAmount, credit: 0, description: input.description },
        { accountId: arId, debit: 0, credit: totalAmount, description: input.description },
      ];
    }

    case 'PAY_PAYABLE': {
      // Bayar hutang usaha — Dr. AP, Cr. Cash/Bank
      const cashId = await getAccountId('1101');
      const bankId = await getAccountId('1111');
      const apId = await getAccountId('2101');
      const creditId = category === 'bank' ? bankId : cashId;

      return [
        { accountId: apId, debit: totalAmount, credit: 0, description: input.description },
        { accountId: creditId, debit: 0, credit: totalAmount, description: input.description },
      ];
    }

    case 'SCALE_TICKET': {
      // Timbangan TBS masuk — Dr. Persediaan TBS, Cr. Hutang Kemitraan
      const persediaanTbsId = await getAccountId('1131');
      const hutangMitraId = await getAccountId('2121');
      
      return [
        { accountId: persediaanTbsId, debit: totalAmount, credit: 0, description: input.description },
        { accountId: hutangMitraId, debit: 0, credit: totalAmount, description: input.description },
      ];
    }

    case 'PARTNER_PAYMENT': {
      // Pembayaran ke Mitra — Dr. Hutang Kemitraan, Cr. Kas/Bank
      const hutangMitraId = await getAccountId('2121');
      const cashId = await getAccountId('1101');
      const bankId = await getAccountId('1111');
      const creditId = category === 'bank' ? bankId : cashId;
      
      return [
        { accountId: hutangMitraId, debit: totalAmount, credit: 0, description: input.description },
        { accountId: creditId, debit: 0, credit: totalAmount, description: input.description },
      ];
    }

    default:
      throw new Error(`Unknown transaction type: ${type}`);
  }
}

/**
 * Create a full transaction with auto-generated journal
 */
export async function createTransaction(input: TransactionInput) {
  const lines = await generateJournalLines(input);

  // Validate balance
  const totalDebit = lines.reduce((sum, l) => sum + l.debit, 0);
  const totalCredit = lines.reduce((sum, l) => sum + l.credit, 0);
  if (Math.abs(totalDebit - totalCredit) > 0.01) {
    throw new Error(`Journal tidak balance: Debit ${totalDebit} ≠ Credit ${totalCredit}`);
  }

  const transaction = await prisma.transaction.create({
    data: {
      date: input.date,
      type: input.type,
      category: input.category,
      reference: input.reference,
      description: input.description,
      totalAmount: input.totalAmount,
      status: 'POSTED',
      customerId: input.customerId,
      vendorId: input.vendorId,
      departmentId: input.departmentId,
      projectId: input.projectId,
      notes: input.notes,
      journalEntries: {
        create: {
          date: input.date,
          reference: input.reference,
          description: input.description,
          status: 'POSTED',
          lines: {
            create: lines,
          },
        },
      },
    },
    include: {
      journalEntries: {
        include: { lines: { include: { account: true } } },
      },
    },
  });

  return transaction;
}
