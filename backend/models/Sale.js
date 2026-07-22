const mongoose = require('mongoose');

const saleSchema = new mongoose.Schema({
  date: {
    type: String, // YYYY-MM-DD
    required: true,
    unique: true
  },
  msSales: { type: Number, default: 0 },
  hsdSales: { type: Number, default: 0 },
  dailyTotal: { type: Number, default: 0 },
  
  msCommissionRate: { type: Number, default: 0 },
  hsdCommissionRate: { type: Number, default: 0 },
  
  msCommissionAmount: { type: Number, default: 0 },
  hsdCommissionAmount: { type: Number, default: 0 },
  
  totalCommission: { type: Number, default: 0 },
  grandTotal: { type: Number, default: 0 },
  
  notes: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Sale', saleSchema);
