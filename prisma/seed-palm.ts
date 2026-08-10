import { PrismaClient } from '@prisma/client';
import { createTransaction } from '../src/lib/accounting/journal-engine';
import { createScaleTicket } from '../src/app/actions/scale-ticket';
import { payPartner } from '../src/app/actions/partner-payment';

const prisma = new PrismaClient();

async function seedPalmData() {
  console.log('🌴 Memulai pembuatan data sampel Operasional Kelapa Sawit...');

  // 1. Tambah Mitra (Partners)
  const partnersData = [
    { code: 'PTR-003', name: 'KUD Sumber Rejeki', type: 'KELOMPOK_TANI', areaHa: 120, address: 'Desa Bangun Purba' },
    { code: 'PTR-004', name: 'Bapak Sugeng', type: 'PRIBADI', areaHa: 15, address: 'Blok B, Afdeling 2' },
    { code: 'PTR-005', name: 'Koperasi Unit Desa Harapan', type: 'KELOMPOK_TANI', areaHa: 250, address: 'Kecamatan Tapung' },
  ];

  const partners = [];
  for (const p of partnersData) {
    const partner = await prisma.partner.upsert({
      where: { code: p.code },
      update: {},
      create: { ...p, phone: '081100000' + Math.floor(Math.random() * 1000) },
    });
    partners.push(partner);
  }
  console.log('✅ Mitra kemitraan berhasil ditambahkan.');

  // 2. Setup Harga TBS (3 hari terakhir)
  const today = new Date();
  today.setHours(8, 0, 0, 0); // Pagi hari

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const twoDaysAgo = new Date(today);
  twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

  const dates = [twoDaysAgo, yesterday, today];
  const grades = ['GRADE_A', 'GRADE_B', 'GRADE_C'];
  
  // Base prices
  let basePrice = 2800; 
  
  for (const d of dates) {
    for (let i = 0; i < grades.length; i++) {
      // Harga grade A tertinggi, B turun 100, C turun 200
      const price = basePrice - (i * 100) + Math.floor(Math.random() * 50);
      try {
        await prisma.tbsPrice.upsert({
          where: { date_grade: { date: d, grade: grades[i] } },
          update: { price },
          create: { date: d, grade: grades[i], price },
        });
      } catch (e) {
        // Abaikan jika sudah ada
      }
    }
    basePrice += 20; // Tren harga naik
  }
  console.log('✅ Riwayat Harga TBS berhasil ditambahkan.');

  const latestPrices = await prisma.tbsPrice.findMany({
    where: { date: today },
  });

  const getPrice = (grade: string) => latestPrices.find(p => p.grade === grade)?.price || 2700;

  // 3. Simulasi Tiket Timbangan Harian
  console.log('🚛 Mensimulasikan truk masuk jembatan timbang (Auto-Journal)...');
  
  // KUD Sumber Rejeki kirim 3 truk
  await createScaleTicket({
    partnerId: partners[0].id, vehicleNumber: 'BM 8899 XY', driverName: 'Ujang',
    grossWeight: 14500, tareWeight: 6500, grade: 'GRADE_A', pricePerKg: getPrice('GRADE_A')
  });
  await createScaleTicket({
    partnerId: partners[0].id, vehicleNumber: 'BM 7711 ZZ', driverName: 'Sitorus',
    grossWeight: 15200, tareWeight: 6700, grade: 'GRADE_B', pricePerKg: getPrice('GRADE_B')
  });
  await createScaleTicket({
    partnerId: partners[0].id, vehicleNumber: 'BM 4433 AA', driverName: 'Tono',
    grossWeight: 13800, tareWeight: 6300, grade: 'GRADE_A', pricePerKg: getPrice('GRADE_A')
  });

  // Bapak Sugeng kirim 1 truk L300 (kecil)
  await createScaleTicket({
    partnerId: partners[1].id, vehicleNumber: 'BM 1234 BQ', driverName: 'Sugeng Sendiri',
    grossWeight: 4500, tareWeight: 1800, grade: 'GRADE_A', pricePerKg: getPrice('GRADE_A')
  });

  // Koperasi Harapan kirim 2 truk
  await createScaleTicket({
    partnerId: partners[2].id, vehicleNumber: 'BK 9988 QQ', driverName: 'Pardede',
    grossWeight: 22000, tareWeight: 8500, grade: 'GRADE_A', pricePerKg: getPrice('GRADE_A') // Tronton
  });
  await createScaleTicket({
    partnerId: partners[2].id, vehicleNumber: 'BK 5566 KL', driverName: 'Joko',
    grossWeight: 14100, tareWeight: 6400, grade: 'GRADE_C', pricePerKg: getPrice('GRADE_C') // Kualitas C
  });

  console.log('✅ Transaksi timbangan selesai (Hutang Kemitraan & Persediaan TBS telah dijurnal).');

  // 4. Simulasi Pembayaran ke Mitra
  console.log('💰 Mensimulasikan Finance membayar tagihan ke mitra...');
  
  // Finance membayar penuh tagihan Bapak Sugeng via Transfer Bank
  const unpaidSugeng = await prisma.scaleTicket.aggregate({
    where: { partnerId: partners[1].id, status: 'UNPAID' },
    _sum: { totalAmount: true }
  });
  if (unpaidSugeng._sum.totalAmount) {
    await payPartner({
      partnerId: partners[1].id,
      amount: unpaidSugeng._sum.totalAmount,
      notes: 'Pembayaran Lunas Truk L300',
      paymentMethod: 'bank'
    });
  }

  // Finance membayar cicilan/parsial tagihan Koperasi Harapan
  await payPartner({
    partnerId: partners[2].id,
    amount: 15000000,
    notes: 'DP Pembayaran TBS',
    paymentMethod: 'bank'
  });

  console.log('✅ Pembayaran Mitra selesai (Hutang Kemitraan berkurang & Kas/Bank berkurang).');

  // 5. Simulasi Pengeluaran Operasional (Solar & Sparepart Pabrik)
  console.log('⚙️ Mensimulasikan biaya operasional pabrik...');
  
  await createTransaction({
    date: new Date(),
    type: 'EXPENSE',
    category: 'fuel', // BBM (Solar)
    reference: 'PO-SOLAR-001',
    description: 'Pembelian Solar Pabrik 5000 Liter (PT. Pertamina)',
    totalAmount: 48500000, // Rp 9700/L
  });

  await createTransaction({
    date: new Date(),
    type: 'EXPENSE',
    category: 'maintenance',
    reference: 'PO-SPARE-001',
    description: 'Beli Bearing & Sparepart Mesin Press',
    totalAmount: 12500000,
  });

  // 6. Simulasi Penjualan (Tender CPO)
  console.log('🚢 Mensimulasikan Penjualan CPO (Tender)...');
  
  await createTransaction({
    date: new Date(),
    type: 'SALE',
    category: 'cpo', // Pendapatan Penjualan CPO
    reference: 'INV-CPO-001',
    description: 'Penjualan Tender CPO 500 Ton ke PT. Sinarmas (Lunas Terbayar)',
    totalAmount: 5800000000, // Misal 5.8 Miliar (Kira-kira 11.600 / kg)
  });

  console.log('✅ Operasional dan Penjualan selesai dijurnal.');
  console.log('🎉 SEMUA DATA SAMPEL KELAPA SAWIT BERHASIL DIBUAT!');
}

seedPalmData()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
