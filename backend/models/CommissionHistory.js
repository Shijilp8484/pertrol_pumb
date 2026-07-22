const mongoose = require('mongoose');

const commissionHistorySchema = new mongoose.Schema({
  oldMsRate: { type: Number },
  newMsRate: { type: Number },
  oldHsdRate: { type: Number },
  newHsdRate: { type: Number },
  changedBy: { type: String, default: 'Admin' },
}, { timestamps: true });

module.exports = mongoose.model('CommissionHistory', commissionHistorySchema);
