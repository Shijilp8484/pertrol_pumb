const mongoose = require('mongoose');
require('dotenv').config();
const db = require('./db');

const data = [
  { date: '2026-06-01', ms: 947.66, hsd: 730.48 },
  { date: '2026-06-02', ms: 821.89, hsd: 48.86 },
  { date: '2026-06-03', ms: 717.85, hsd: 0 },
  { date: '2026-06-04', ms: 671.21, hsd: 0 },
  { date: '2026-06-05', ms: 738.63, hsd: 524.36 },
  { date: '2026-06-06', ms: 778.72, hsd: 698.72 },
];

const msRate = 3.58;
const hsdRate = 2.17;

async function seedFirstWeek() {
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
    console.log(`Inserted ${item.date} to Atlas`);
  }
  
  console.log('Done seeding week 1 to Atlas');
  process.exit(0);
}

seedFirstWeek().catch(console.error);
