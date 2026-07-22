const mongoose = require('mongoose');

const commissionSettingSchema = new mongoose.Schema({
  msCommissionRate: { type: Number, required: true, default: 3.51 },
  hsdCommissionRate: { type: Number, required: true, default: 2.14 },
}, { timestamps: true });

module.exports = mongoose.model('CommissionSetting', commissionSettingSchema);
