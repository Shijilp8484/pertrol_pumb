const db = require('./db');

const data = [
  { date: '2026-06-07', ms: 620.07, hsd: 891.98 },
  { date: '2026-06-08', ms: 756.27, hsd: 873.41 },
  { date: '2026-06-09', ms: 942.1, hsd: 797.58 },
  { date: '2026-06-10', ms: 901.65, hsd: 1009.81 },
  { date: '2026-06-11', ms: 608.74, hsd: 920.52 },
  { date: '2026-06-12', ms: 42, hsd: 937.05 },
  { date: '2026-06-13', ms: 0, hsd: 654 },
  { date: '2026-06-14', ms: 556.6, hsd: 507.87 },
  { date: '2026-06-15', ms: 778.02, hsd: 738.34 },
  { date: '2026-06-16', ms: 867.51, hsd: 753.61 },
  { date: '2026-06-17', ms: 735.17, hsd: 684.48 },
  { date: '2026-06-18', ms: 777.12, hsd: 685.19 },
  { date: '2026-06-19', ms: 699.25, hsd: 830.25 },
  { date: '2026-06-20', ms: 804.54, hsd: 226.92 },
  { date: '2026-06-21', ms: 499.41, hsd: 115.22 },
  { date: '2026-06-22', ms: 802.83, hsd: 141.07 },
  { date: '2026-06-23', ms: 778.54, hsd: 0 },
  { date: '2026-06-24', ms: 727.24, hsd: 0 },
  { date: '2026-06-25', ms: 163.27, hsd: 144.7 },
  { date: '2026-06-26', ms: 681.42, hsd: 625.02 },
  { date: '2026-06-27', ms: 818.61, hsd: 776.97 },
  { date: '2026-06-28', ms: 500.5, hsd: 567.46 },
  { date: '2026-06-29', ms: 762.69, hsd: 880.44 },
  { date: '2026-06-30', ms: 902.78, hsd: 778.57 }
];

const msRate = 3.58;
const hsdRate = 2.17;

async function seed() {
  await db.connect();
  
  for (const item of data) {
    const msComm = item.ms * msRate;
    const hsdComm = item.hsd * hsdRate;
    
    await db.saveSale({
      date: item.date,
      msSales: item.ms,
      hsdSales: item.hsd,
      dailyTotal: item.ms + item.hsd,
      msCommissionRate: msRate,
      hsdCommissionRate: hsdRate,
      msCommissionAmount: msComm,
      hsdCommissionAmount: hsdComm,
      totalCommission: msComm + hsdComm,
      grandTotal: item.ms + item.hsd + msComm + hsdComm,
      notes: ''
    });
    console.log(`Inserted ${item.date}`);
  }
  
  console.log('Done seeding');
  process.exit(0);
}

seed().catch(console.error);
