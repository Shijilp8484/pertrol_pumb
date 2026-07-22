const mongoose = require('mongoose');
const db = require('./db');
const Sale = require('./models/Sale');

async function updateRates() {
  await db.connect();
  
  const msRate = 3.58;
  const hsdRate = 2.17;
  
  // Find the sales between June 1 and June 6
  const sales = await Sale.find({ 
    date: { $gte: '2026-06-01', $lte: '2026-06-06' } 
  });
  
  console.log(`Found ${sales.length} records to update.`);
  
  for (let sale of sales) {
    const msComm = sale.msSales * msRate;
    const hsdComm = sale.hsdSales * hsdRate;
    
    sale.msCommissionRate = msRate;
    sale.hsdCommissionRate = hsdRate;
    sale.msCommissionAmount = msComm;
    sale.hsdCommissionAmount = hsdComm;
    sale.totalCommission = msComm + hsdComm;
    sale.grandTotal = sale.dailyTotal + sale.totalCommission;
    
    await sale.save();
    console.log(`Updated date: ${sale.date}`);
  }
  
  console.log('Successfully updated commission rates!');
  process.exit(0);
}

updateRates().catch(err => {
  console.error(err);
  process.exit(1);
});
