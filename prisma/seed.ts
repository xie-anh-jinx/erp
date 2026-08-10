import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding FIMS data...');

  // --- Company ---
  await prisma.company.upsert({
    where: { id: 'main-company' },
    update: {},
    create: {
      id: 'main-company',
      name: 'PT. Nusantara Maju Sejahtera',
      taxId: '01.234.567.8-901.000',
      address: 'Jl. Sudirman No. 123, Jakarta Pusat 10220',
      phone: '021-12345678',
      email: 'finance@nusantara.co.id',
      currency: 'IDR',
    },
  });
  console.log('✅ Company created');

  // --- Chart of Accounts (COA) ---
  const accounts = [
    // ══════════════════════════════════════════════
    // 1. ASET
    // ══════════════════════════════════════════════
    { code: '1000', name: 'ASET', type: 'ASSET', subType: null, normalBalance: 'DEBIT', isParent: true, isSystemAccount: true },

    // 1.1 Aset Lancar
    { code: '1100', name: 'Aset Lancar', type: 'ASSET', subType: 'current_asset', normalBalance: 'DEBIT', isParent: true, parentCode: '1000' },
    { code: '1101', name: 'Kas di Tangan', type: 'ASSET', subType: 'current_asset', normalBalance: 'DEBIT', parentCode: '1100', cashFlowType: 'OPERATING', isSystemAccount: true },
    { code: '1102', name: 'Kas Kecil (Petty Cash)', type: 'ASSET', subType: 'current_asset', normalBalance: 'DEBIT', parentCode: '1100', cashFlowType: 'OPERATING' },
    { code: '1111', name: 'Bank BCA', type: 'ASSET', subType: 'current_asset', normalBalance: 'DEBIT', parentCode: '1100', cashFlowType: 'OPERATING' },
    { code: '1112', name: 'Bank Mandiri', type: 'ASSET', subType: 'current_asset', normalBalance: 'DEBIT', parentCode: '1100', cashFlowType: 'OPERATING' },
    { code: '1113', name: 'Bank BRI', type: 'ASSET', subType: 'current_asset', normalBalance: 'DEBIT', parentCode: '1100', cashFlowType: 'OPERATING' },
    { code: '1114', name: 'Bank BNI', type: 'ASSET', subType: 'current_asset', normalBalance: 'DEBIT', parentCode: '1100', cashFlowType: 'OPERATING' },
    { code: '1120', name: 'Piutang Usaha', type: 'ASSET', subType: 'current_asset', normalBalance: 'DEBIT', parentCode: '1100', cashFlowType: 'OPERATING', isSystemAccount: true },
    { code: '1121', name: 'Cadangan Kerugian Piutang', type: 'ASSET', subType: 'current_asset', normalBalance: 'CREDIT', parentCode: '1100', cashFlowType: 'OPERATING' },
    { code: '1130', name: 'Persediaan Barang', type: 'ASSET', subType: 'current_asset', normalBalance: 'DEBIT', parentCode: '1100', cashFlowType: 'OPERATING' },
    { code: '1131', name: 'Persediaan TBS', type: 'ASSET', subType: 'current_asset', normalBalance: 'DEBIT', parentCode: '1100', cashFlowType: 'OPERATING' },
    { code: '1132', name: 'Persediaan CPO', type: 'ASSET', subType: 'current_asset', normalBalance: 'DEBIT', parentCode: '1100', cashFlowType: 'OPERATING' },
    { code: '1140', name: 'PPN Masukan', type: 'ASSET', subType: 'current_asset', normalBalance: 'DEBIT', parentCode: '1100', isSystemAccount: true },
    { code: '1150', name: 'Biaya Dibayar di Muka', type: 'ASSET', subType: 'current_asset', normalBalance: 'DEBIT', parentCode: '1100' },
    { code: '1160', name: 'Uang Muka Pembelian', type: 'ASSET', subType: 'current_asset', normalBalance: 'DEBIT', parentCode: '1100' },

    // 1.2 Aset Tetap
    { code: '1200', name: 'Aset Tetap', type: 'ASSET', subType: 'fixed_asset', normalBalance: 'DEBIT', isParent: true, parentCode: '1000' },
    { code: '1211', name: 'Tanah', type: 'ASSET', subType: 'fixed_asset', normalBalance: 'DEBIT', parentCode: '1200', cashFlowType: 'INVESTING' },
    { code: '1212', name: 'Bangunan', type: 'ASSET', subType: 'fixed_asset', normalBalance: 'DEBIT', parentCode: '1200', cashFlowType: 'INVESTING' },
    { code: '1213', name: 'Akumulasi Penyusutan Bangunan', type: 'ASSET', subType: 'fixed_asset', normalBalance: 'CREDIT', parentCode: '1200' },
    { code: '1221', name: 'Peralatan & Mesin', type: 'ASSET', subType: 'fixed_asset', normalBalance: 'DEBIT', parentCode: '1200', cashFlowType: 'INVESTING' },
    { code: '1222', name: 'Akumulasi Penyusutan Peralatan', type: 'ASSET', subType: 'fixed_asset', normalBalance: 'CREDIT', parentCode: '1200' },
    { code: '1231', name: 'Kendaraan', type: 'ASSET', subType: 'fixed_asset', normalBalance: 'DEBIT', parentCode: '1200', cashFlowType: 'INVESTING' },
    { code: '1232', name: 'Akumulasi Penyusutan Kendaraan', type: 'ASSET', subType: 'fixed_asset', normalBalance: 'CREDIT', parentCode: '1200' },
    { code: '1241', name: 'Peralatan Komputer & IT', type: 'ASSET', subType: 'fixed_asset', normalBalance: 'DEBIT', parentCode: '1200', cashFlowType: 'INVESTING' },
    { code: '1242', name: 'Akumulasi Penyusutan Komputer', type: 'ASSET', subType: 'fixed_asset', normalBalance: 'CREDIT', parentCode: '1200' },
    { code: '1251', name: 'Inventaris Kantor', type: 'ASSET', subType: 'fixed_asset', normalBalance: 'DEBIT', parentCode: '1200', cashFlowType: 'INVESTING' },
    { code: '1252', name: 'Akumulasi Penyusutan Inventaris', type: 'ASSET', subType: 'fixed_asset', normalBalance: 'CREDIT', parentCode: '1200' },

    // ══════════════════════════════════════════════
    // 2. KEWAJIBAN
    // ══════════════════════════════════════════════
    { code: '2000', name: 'KEWAJIBAN', type: 'LIABILITY', subType: null, normalBalance: 'CREDIT', isParent: true, isSystemAccount: true },

    // 2.1 Kewajiban Lancar
    { code: '2100', name: 'Kewajiban Lancar', type: 'LIABILITY', subType: 'current_liability', normalBalance: 'CREDIT', isParent: true, parentCode: '2000' },
    { code: '2101', name: 'Hutang Usaha', type: 'LIABILITY', subType: 'current_liability', normalBalance: 'CREDIT', parentCode: '2100', cashFlowType: 'OPERATING', isSystemAccount: true },
    { code: '2110', name: 'PPN Keluaran', type: 'LIABILITY', subType: 'current_liability', normalBalance: 'CREDIT', parentCode: '2100', isSystemAccount: true },
    { code: '2111', name: 'Hutang PPh 21 (Gaji)', type: 'LIABILITY', subType: 'current_liability', normalBalance: 'CREDIT', parentCode: '2100', isSystemAccount: true },
    { code: '2112', name: 'Hutang PPh 23', type: 'LIABILITY', subType: 'current_liability', normalBalance: 'CREDIT', parentCode: '2100' },
    { code: '2113', name: 'Hutang PPh 4 Ayat 2', type: 'LIABILITY', subType: 'current_liability', normalBalance: 'CREDIT', parentCode: '2100' },
    { code: '2114', name: 'Hutang PPh Badan', type: 'LIABILITY', subType: 'current_liability', normalBalance: 'CREDIT', parentCode: '2100' },
    { code: '2120', name: 'Hutang Gaji', type: 'LIABILITY', subType: 'current_liability', normalBalance: 'CREDIT', parentCode: '2100', cashFlowType: 'OPERATING' },
    { code: '2121', name: 'Hutang Kemitraan (TBS)', type: 'LIABILITY', subType: 'current_liability', normalBalance: 'CREDIT', parentCode: '2100', cashFlowType: 'OPERATING' },
    { code: '2130', name: 'Uang Muka Penjualan', type: 'LIABILITY', subType: 'current_liability', normalBalance: 'CREDIT', parentCode: '2100' },
    { code: '2140', name: 'Biaya Akrual', type: 'LIABILITY', subType: 'current_liability', normalBalance: 'CREDIT', parentCode: '2100' },

    // 2.2 Kewajiban Jangka Panjang
    { code: '2200', name: 'Kewajiban Jangka Panjang', type: 'LIABILITY', subType: 'long_term_liability', normalBalance: 'CREDIT', isParent: true, parentCode: '2000' },
    { code: '2201', name: 'Pinjaman Bank Jangka Panjang', type: 'LIABILITY', subType: 'long_term_liability', normalBalance: 'CREDIT', parentCode: '2200', cashFlowType: 'FINANCING' },
    { code: '2202', name: 'Hutang Leasing', type: 'LIABILITY', subType: 'long_term_liability', normalBalance: 'CREDIT', parentCode: '2200', cashFlowType: 'FINANCING' },

    // ══════════════════════════════════════════════
    // 3. EKUITAS
    // ══════════════════════════════════════════════
    { code: '3000', name: 'EKUITAS', type: 'EQUITY', subType: null, normalBalance: 'CREDIT', isParent: true, isSystemAccount: true },
    { code: '3100', name: 'Modal Disetor', type: 'EQUITY', subType: 'paid_in_capital', normalBalance: 'CREDIT', parentCode: '3000', cashFlowType: 'FINANCING', isSystemAccount: true },
    { code: '3200', name: 'Laba Ditahan', type: 'EQUITY', subType: 'retained_earnings', normalBalance: 'CREDIT', parentCode: '3000', isSystemAccount: true },
    { code: '3300', name: 'Laba Tahun Berjalan', type: 'EQUITY', subType: 'retained_earnings', normalBalance: 'CREDIT', parentCode: '3000', isSystemAccount: true },
    { code: '3400', name: 'Prive / Dividen', type: 'EQUITY', subType: 'paid_in_capital', normalBalance: 'DEBIT', parentCode: '3000', cashFlowType: 'FINANCING' },

    // ══════════════════════════════════════════════
    // 4. PENDAPATAN
    // ══════════════════════════════════════════════
    { code: '4000', name: 'PENDAPATAN', type: 'REVENUE', subType: null, normalBalance: 'CREDIT', isParent: true, isSystemAccount: true },
    { code: '4100', name: 'Pendapatan Usaha', type: 'REVENUE', subType: 'operating_revenue', normalBalance: 'CREDIT', isParent: true, parentCode: '4000' },
    { code: '4101', name: 'Pendapatan Jasa', type: 'REVENUE', subType: 'operating_revenue', normalBalance: 'CREDIT', parentCode: '4100', cashFlowType: 'OPERATING', isSystemAccount: true },
    { code: '4102', name: 'Pendapatan Penjualan Barang', type: 'REVENUE', subType: 'operating_revenue', normalBalance: 'CREDIT', parentCode: '4100', cashFlowType: 'OPERATING' },
    { code: '4103', name: 'Pendapatan Proyek', type: 'REVENUE', subType: 'operating_revenue', normalBalance: 'CREDIT', parentCode: '4100', cashFlowType: 'OPERATING' },
    { code: '4104', name: 'Pendapatan Penjualan CPO', type: 'REVENUE', subType: 'operating_revenue', normalBalance: 'CREDIT', parentCode: '4100', cashFlowType: 'OPERATING' },
    { code: '4200', name: 'Pendapatan Lain-lain', type: 'REVENUE', subType: 'other_revenue', normalBalance: 'CREDIT', isParent: true, parentCode: '4000' },
    { code: '4201', name: 'Pendapatan Bunga', type: 'REVENUE', subType: 'other_revenue', normalBalance: 'CREDIT', parentCode: '4200', cashFlowType: 'INVESTING' },
    { code: '4202', name: 'Laba Penjualan Aset', type: 'REVENUE', subType: 'other_revenue', normalBalance: 'CREDIT', parentCode: '4200', cashFlowType: 'INVESTING' },
    { code: '4203', name: 'Pendapatan Lainnya', type: 'REVENUE', subType: 'other_revenue', normalBalance: 'CREDIT', parentCode: '4200', cashFlowType: 'OPERATING' },

    // ══════════════════════════════════════════════
    // 5. HARGA POKOK PENJUALAN
    // ══════════════════════════════════════════════
    { code: '5000', name: 'HARGA POKOK', type: 'EXPENSE', subType: 'cogs', normalBalance: 'DEBIT', isParent: true, isSystemAccount: true },
    { code: '5100', name: 'HPP Barang Terjual', type: 'EXPENSE', subType: 'cogs', normalBalance: 'DEBIT', parentCode: '5000', cashFlowType: 'OPERATING' },
    { code: '5101', name: 'HPP CPO Terjual', type: 'EXPENSE', subType: 'cogs', normalBalance: 'DEBIT', parentCode: '5000', cashFlowType: 'OPERATING' },
    { code: '5200', name: 'Biaya Langsung Proyek', type: 'EXPENSE', subType: 'cogs', normalBalance: 'DEBIT', parentCode: '5000', cashFlowType: 'OPERATING' },

    // ══════════════════════════════════════════════
    // 6. BEBAN OPERASIONAL
    // ══════════════════════════════════════════════
    { code: '6000', name: 'BEBAN OPERASIONAL', type: 'EXPENSE', subType: 'operating_expense', normalBalance: 'DEBIT', isParent: true, isSystemAccount: true },

    // 6.1 Beban Personalia
    { code: '6100', name: 'Beban Personalia', type: 'EXPENSE', subType: 'operating_expense', normalBalance: 'DEBIT', isParent: true, parentCode: '6000' },
    { code: '6101', name: 'Gaji & Tunjangan', type: 'EXPENSE', subType: 'operating_expense', normalBalance: 'DEBIT', parentCode: '6100', cashFlowType: 'OPERATING', isSystemAccount: true },
    { code: '6102', name: 'BPJS Ketenagakerjaan', type: 'EXPENSE', subType: 'operating_expense', normalBalance: 'DEBIT', parentCode: '6100', cashFlowType: 'OPERATING' },
    { code: '6103', name: 'BPJS Kesehatan', type: 'EXPENSE', subType: 'operating_expense', normalBalance: 'DEBIT', parentCode: '6100', cashFlowType: 'OPERATING' },
    { code: '6104', name: 'Uang Lembur', type: 'EXPENSE', subType: 'operating_expense', normalBalance: 'DEBIT', parentCode: '6100', cashFlowType: 'OPERATING' },
    { code: '6105', name: 'THR & Bonus', type: 'EXPENSE', subType: 'operating_expense', normalBalance: 'DEBIT', parentCode: '6100', cashFlowType: 'OPERATING' },

    // 6.2 Beban Kantor
    { code: '6200', name: 'Beban Kantor', type: 'EXPENSE', subType: 'operating_expense', normalBalance: 'DEBIT', isParent: true, parentCode: '6000' },
    { code: '6201', name: 'Sewa Kantor', type: 'EXPENSE', subType: 'operating_expense', normalBalance: 'DEBIT', parentCode: '6200', cashFlowType: 'OPERATING' },
    { code: '6202', name: 'Listrik & Air', type: 'EXPENSE', subType: 'operating_expense', normalBalance: 'DEBIT', parentCode: '6200', cashFlowType: 'OPERATING' },
    { code: '6203', name: 'Internet & Telepon', type: 'EXPENSE', subType: 'operating_expense', normalBalance: 'DEBIT', parentCode: '6200', cashFlowType: 'OPERATING' },
    { code: '6204', name: 'Alat Tulis Kantor (ATK)', type: 'EXPENSE', subType: 'operating_expense', normalBalance: 'DEBIT', parentCode: '6200', cashFlowType: 'OPERATING' },
    { code: '6205', name: 'Perlengkapan Kantor', type: 'EXPENSE', subType: 'operating_expense', normalBalance: 'DEBIT', parentCode: '6200', cashFlowType: 'OPERATING' },

    // 6.3 Beban Operasional
    { code: '6300', name: 'Beban Operasional Lainnya', type: 'EXPENSE', subType: 'operating_expense', normalBalance: 'DEBIT', isParent: true, parentCode: '6000' },
    { code: '6301', name: 'BBM & Transportasi', type: 'EXPENSE', subType: 'operating_expense', normalBalance: 'DEBIT', parentCode: '6300', cashFlowType: 'OPERATING' },
    { code: '6302', name: 'Perawatan & Perbaikan', type: 'EXPENSE', subType: 'operating_expense', normalBalance: 'DEBIT', parentCode: '6300', cashFlowType: 'OPERATING' },
    { code: '6303', name: 'Penyusutan Aset Tetap', type: 'EXPENSE', subType: 'operating_expense', normalBalance: 'DEBIT', parentCode: '6300', cashFlowType: 'OPERATING', isSystemAccount: true },
    { code: '6304', name: 'Asuransi', type: 'EXPENSE', subType: 'operating_expense', normalBalance: 'DEBIT', parentCode: '6300', cashFlowType: 'OPERATING' },
    { code: '6305', name: 'Biaya Perjalanan Dinas', type: 'EXPENSE', subType: 'operating_expense', normalBalance: 'DEBIT', parentCode: '6300', cashFlowType: 'OPERATING' },
    { code: '6306', name: 'Biaya Representasi', type: 'EXPENSE', subType: 'operating_expense', normalBalance: 'DEBIT', parentCode: '6300', cashFlowType: 'OPERATING' },
    { code: '6307', name: 'Beban Angkut TBS', type: 'EXPENSE', subType: 'operating_expense', normalBalance: 'DEBIT', parentCode: '6300', cashFlowType: 'OPERATING' },
    { code: '6308', name: 'Beban Timbang', type: 'EXPENSE', subType: 'operating_expense', normalBalance: 'DEBIT', parentCode: '6300', cashFlowType: 'OPERATING' },

    // 6.4 Beban Pemasaran
    { code: '6400', name: 'Beban Pemasaran', type: 'EXPENSE', subType: 'operating_expense', normalBalance: 'DEBIT', isParent: true, parentCode: '6000' },
    { code: '6401', name: 'Iklan & Promosi', type: 'EXPENSE', subType: 'operating_expense', normalBalance: 'DEBIT', parentCode: '6400', cashFlowType: 'OPERATING' },
    { code: '6402', name: 'Komisi Penjualan', type: 'EXPENSE', subType: 'operating_expense', normalBalance: 'DEBIT', parentCode: '6400', cashFlowType: 'OPERATING' },
    { code: '6403', name: 'Event & Pameran', type: 'EXPENSE', subType: 'operating_expense', normalBalance: 'DEBIT', parentCode: '6400', cashFlowType: 'OPERATING' },

    // 6.5 Beban Keuangan
    { code: '6500', name: 'Beban Keuangan', type: 'EXPENSE', subType: 'other_expense', normalBalance: 'DEBIT', isParent: true, parentCode: '6000' },
    { code: '6501', name: 'Biaya Bunga Pinjaman', type: 'EXPENSE', subType: 'other_expense', normalBalance: 'DEBIT', parentCode: '6500', cashFlowType: 'FINANCING' },
    { code: '6502', name: 'Biaya Administrasi Bank', type: 'EXPENSE', subType: 'other_expense', normalBalance: 'DEBIT', parentCode: '6500', cashFlowType: 'OPERATING' },
    { code: '6503', name: 'Kerugian Selisih Kurs', type: 'EXPENSE', subType: 'other_expense', normalBalance: 'DEBIT', parentCode: '6500', cashFlowType: 'OPERATING' },

    // 6.6 Beban Pajak
    { code: '6600', name: 'Beban Pajak', type: 'EXPENSE', subType: 'other_expense', normalBalance: 'DEBIT', isParent: true, parentCode: '6000' },
    { code: '6601', name: 'Beban Pajak Penghasilan Badan', type: 'EXPENSE', subType: 'other_expense', normalBalance: 'DEBIT', parentCode: '6600', cashFlowType: 'OPERATING', isSystemAccount: true },
  ];

  // Build parent lookup map
  const codeToId: Record<string, string> = {};

  for (const acc of accounts) {
    const { parentCode, ...rest } = acc as any;
    const parentId = parentCode ? codeToId[parentCode] : undefined;
    const record = await prisma.account.upsert({
      where: { code: rest.code },
      update: {},
      create: {
        ...rest,
        parentId: parentId ?? null,
      },
    });
    codeToId[rest.code] = record.id;
  }
  console.log(`✅ Created ${accounts.length} accounts (COA)`);

  // --- Tax Rates ---
  const taxRates = [
    { code: 'PPN_OUT', name: 'PPN Keluaran 11%', rate: 0.11, taxType: 'PPN_OUTPUT', accountCode: '2110' },
    { code: 'PPN_IN', name: 'PPN Masukan 11%', rate: 0.11, taxType: 'PPN_INPUT', accountCode: '1140' },
    { code: 'PPH21', name: 'PPh 21 (Gaji) 5%', rate: 0.05, taxType: 'PPH21', accountCode: '2111' },
    { code: 'PPH23_JASA', name: 'PPh 23 Jasa 2%', rate: 0.02, taxType: 'PPH23', accountCode: '2112' },
    { code: 'PPH4_2_SEWA', name: 'PPh 4(2) Sewa 10%', rate: 0.10, taxType: 'PPH4_2', accountCode: '2113' },
    { code: 'PPH_BADAN', name: 'PPh Badan 22%', rate: 0.22, taxType: 'PPH_BADAN', accountCode: '2114' },
  ];

  for (const tax of taxRates) {
    const account = await prisma.account.findUnique({ where: { code: tax.accountCode } });
    await prisma.taxRate.upsert({
      where: { code: tax.code },
      update: {},
      create: {
        code: tax.code,
        name: tax.name,
        rate: tax.rate,
        taxType: tax.taxType,
        accountId: account?.id,
      },
    });
  }
  console.log('✅ Tax rates created');

  // --- Sample Transactions ---
  const kasAccount = await prisma.account.findUnique({ where: { code: '1101' } });
  const revenueAccount = await prisma.account.findUnique({ where: { code: '4101' } });
  const bankBCA = await prisma.account.findUnique({ where: { code: '1111' } });
  const gajiAccount = await prisma.account.findUnique({ where: { code: '6101' } });
  const hutangGaji = await prisma.account.findUnique({ where: { code: '2120' } });
  const listrikAccount = await prisma.account.findUnique({ where: { code: '6202' } });
  const piutangAccount = await prisma.account.findUnique({ where: { code: '1120' } });

  if (kasAccount && revenueAccount && bankBCA && gajiAccount && hutangGaji && listrikAccount && piutangAccount) {
    // Transaction 1: Pendapatan Jasa (Kas Masuk)
    const tx1 = await prisma.transaction.create({
      data: {
        date: new Date('2024-01-05'),
        type: 'SALE',
        category: 'service_revenue',
        reference: 'INV/2024/001',
        description: 'Pendapatan Jasa Konsultasi - PT. ABC',
        totalAmount: 25000000,
        status: 'POSTED',
      },
    });
    await prisma.journalEntry.create({
      data: {
        transactionId: tx1.id,
        date: tx1.date,
        reference: tx1.reference,
        description: tx1.description,
        lines: {
          create: [
            { accountId: kasAccount.id, debit: 25000000, credit: 0, description: 'Terima pembayaran jasa' },
            { accountId: revenueAccount.id, debit: 0, credit: 25000000, description: 'Pendapatan jasa konsultasi' },
          ],
        },
      },
    });

    // Transaction 2: Pembayaran Gaji
    const tx2 = await prisma.transaction.create({
      data: {
        date: new Date('2024-01-31'),
        type: 'SALARY',
        reference: 'PAYROLL/2024/01',
        description: 'Gaji Karyawan Januari 2024',
        totalAmount: 15000000,
        status: 'POSTED',
      },
    });
    await prisma.journalEntry.create({
      data: {
        transactionId: tx2.id,
        date: tx2.date,
        reference: tx2.reference,
        description: tx2.description,
        lines: {
          create: [
            { accountId: gajiAccount.id, debit: 15000000, credit: 0, description: 'Beban gaji Januari' },
            { accountId: kasAccount.id, debit: 0, credit: 15000000, description: 'Pembayaran gaji via kas' },
          ],
        },
      },
    });

    // Transaction 3: Beban Listrik
    const tx3 = await prisma.transaction.create({
      data: {
        date: new Date('2024-01-15'),
        type: 'EXPENSE',
        category: 'electricity',
        reference: 'PLN/2024/01',
        description: 'Tagihan Listrik Kantor Januari 2024',
        totalAmount: 2500000,
        status: 'POSTED',
      },
    });
    await prisma.journalEntry.create({
      data: {
        transactionId: tx3.id,
        date: tx3.date,
        reference: tx3.reference,
        description: tx3.description,
        lines: {
          create: [
            { accountId: listrikAccount.id, debit: 2500000, credit: 0, description: 'Beban listrik Januari' },
            { accountId: kasAccount.id, debit: 0, credit: 2500000, description: 'Bayar tagihan listrik' },
          ],
        },
      },
    });

    // Transaction 4: Piutang (Penjualan Kredit)
    const tx4 = await prisma.transaction.create({
      data: {
        date: new Date('2024-02-10'),
        type: 'SALE',
        category: 'service_revenue',
        reference: 'INV/2024/002',
        description: 'Pendapatan Jasa Desain - PT. XYZ (Kredit 30 hari)',
        totalAmount: 10000000,
        status: 'POSTED',
      },
    });
    await prisma.journalEntry.create({
      data: {
        transactionId: tx4.id,
        date: tx4.date,
        reference: tx4.reference,
        description: tx4.description,
        lines: {
          create: [
            { accountId: piutangAccount.id, debit: 10000000, credit: 0, description: 'Piutang jasa desain' },
            { accountId: revenueAccount.id, debit: 0, credit: 10000000, description: 'Pendapatan jasa desain' },
          ],
        },
      },
    });

    console.log('✅ Sample transactions created');
  }

  // --- Partners (Kemitraan) ---
  await prisma.partner.upsert({
    where: { code: 'PTR-001' },
    update: {},
    create: {
      code: 'PTR-001',
      name: 'Ahmad Subagio',
      type: 'PRIBADI',
      areaHa: 12,
      phone: '08123456789',
      address: 'Desa Sukamaju, Blok C',
    },
  });

  await prisma.partner.upsert({
    where: { code: 'PTR-002' },
    update: {},
    create: {
      code: 'PTR-002',
      name: 'Kelompok Tani Makmur',
      type: 'KELOMPOK_TANI',
      areaHa: 45.5,
      phone: '08129876543',
      address: 'KUD Makmur, Ds. Sukaraja',
    },
  });
  console.log('✅ Sample partners created');

  console.log('🎉 FIMS seed completed successfully!');
}

main()
  .then(async () => { await prisma.$disconnect(); })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
