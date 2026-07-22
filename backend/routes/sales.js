const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');

// @route   POST api/sales
// @desc    Create or update daily sales entry
// @access  Private
router.post('/', auth, async (req, res) => {
  const { 
    date, 
    msSales, 
    hsdSales, 
    dailyTotal,
    msCommissionRate,
    hsdCommissionRate,
    msCommissionAmount,
    hsdCommissionAmount,
    totalCommission,
    grandTotal,
    notes 
  } = req.body;

  if (!date) {
    return res.status(400).json({ message: 'Date is required' });
  }

  try {
    const savedSale = await db.saveSale({
      date,
      msSales,
      hsdSales,
      dailyTotal,
      msCommissionRate,
      hsdCommissionRate,
      msCommissionAmount,
      hsdCommissionAmount,
      totalCommission,
      grandTotal,
      notes
    });
    res.status(200).json({
      message: 'Daily sales entry saved successfully',
      sale: savedSale
    });
  } catch (err) {
    console.error('Error saving sales entry:', err);
    res.status(500).json({ message: 'Server error while saving sales' });
  }
});

// @route   GET api/sales/history
// @desc    Get all sales history sorted by date descending
// @access  Private
router.get('/history', auth, async (req, res) => {
  try {
    const sales = await db.findSales();
    const history = [...sales].sort((a, b) => a.date.localeCompare(b.date));
    res.json(history);
  } catch (err) {
    console.error('Error fetching history:', err);
    res.status(500).json({ message: 'Server error fetching sales history' });
  }
});

// @route   GET api/sales/summary
// @desc    Get daily, monthly, and yearly summaries for a target date
// @access  Private
router.get('/summary', auth, async (req, res) => {
  try {
    const sales = await db.findSales();
    
    const targetDate = req.query.date || new Date().toISOString().split('T')[0];
    const targetMonth = targetDate.substring(0, 7); // YYYY-MM
    const targetYear = targetDate.substring(0, 4); // YYYY

    // 1. Target Date Sales
    const todaySale = sales.find(s => s.date === targetDate) || {
      date: targetDate,
      msSales: 0, hsdSales: 0, dailyTotal: 0,
      msCommissionAmount: 0, hsdCommissionAmount: 0,
      totalCommission: 0, grandTotal: 0,
      notes: 'No sales logged for this date'
    };

    // 2. Month-To-Date Summary (MTD)
    const monthlySales = sales.filter(s => s.date.startsWith(targetMonth));
    const monthlySummary = monthlySales.reduce((acc, curr) => {
      acc.msSales += curr.msSales || 0;
      acc.hsdSales += curr.hsdSales || 0;
      acc.dailyTotal += curr.dailyTotal || 0;
      acc.msCommissionAmount += curr.msCommissionAmount || 0;
      acc.hsdCommissionAmount += curr.hsdCommissionAmount || 0;
      acc.totalCommission += curr.totalCommission || 0;
      acc.grandTotal += curr.grandTotal || 0;
      return acc;
    }, { msSales: 0, hsdSales: 0, dailyTotal: 0, msCommissionAmount: 0, hsdCommissionAmount: 0, totalCommission: 0, grandTotal: 0 });

    // 3. Year-To-Date Summary (YTD)
    const yearlySales = sales.filter(s => s.date.startsWith(targetYear));
    const yearlySummary = yearlySales.reduce((acc, curr) => {
      acc.msSales += curr.msSales || 0;
      acc.hsdSales += curr.hsdSales || 0;
      acc.dailyTotal += curr.dailyTotal || 0;
      acc.msCommissionAmount += curr.msCommissionAmount || 0;
      acc.hsdCommissionAmount += curr.hsdCommissionAmount || 0;
      acc.totalCommission += curr.totalCommission || 0;
      acc.grandTotal += curr.grandTotal || 0;
      return acc;
    }, { msSales: 0, hsdSales: 0, dailyTotal: 0, msCommissionAmount: 0, hsdCommissionAmount: 0, totalCommission: 0, grandTotal: 0 });

    res.json({
      targetDate,
      today: todaySale,
      monthly: {
        ...monthlySummary,
        count: monthlySales.length
      },
      yearly: {
        ...yearlySummary,
        count: yearlySales.length
      }
    });
  } catch (err) {
    console.error('Error calculating summaries:', err);
    res.status(500).json({ message: 'Server error compiling summaries' });
  }
});

// @route   GET api/sales/trends
// @desc    Get chart trend data (daily for month, monthly for year)
// @access  Private
router.get('/trends', auth, async (req, res) => {
  try {
    const sales = await db.findSales();
    const targetDate = req.query.date || new Date().toISOString().split('T')[0];
    const targetMonth = targetDate.substring(0, 7);
    const targetYear = targetDate.substring(0, 4);

    // 1. Daily trends in the selected month
    const dailyTrends = sales
      .filter(s => s.date.startsWith(targetMonth))
      .map(s => ({
        date: s.date.substring(8), // Just dd
        fullDate: s.date,
        msSales: s.msSales,
        hsdSales: s.hsdSales,
        dailyTotal: s.dailyTotal,
        totalCommission: s.totalCommission,
        grandTotal: s.grandTotal
      }));

    // 2. Monthly trends in the selected year
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyTrends = months.map((monthName, index) => {
      const monthPrefix = `${targetYear}-${String(index + 1).padStart(2, '0')}`;
      const monthSales = sales.filter(s => s.date.startsWith(monthPrefix));
      
      const sums = monthSales.reduce((acc, curr) => {
        acc.msSales += curr.msSales || 0;
        acc.hsdSales += curr.hsdSales || 0;
        acc.dailyTotal += curr.dailyTotal || 0;
        acc.totalCommission += curr.totalCommission || 0;
        acc.grandTotal += curr.grandTotal || 0;
        return acc;
      }, { msSales: 0, hsdSales: 0, dailyTotal: 0, totalCommission: 0, grandTotal: 0 });

      return {
        month: monthName,
        monthKey: monthPrefix,
        ...sums
      };
    });

    res.json({
      dailyTrends,
      monthlyTrends
    });
  } catch (err) {
    console.error('Error compiling trend data:', err);
    res.status(500).json({ message: 'Server error compiling trend charts data' });
  }
});

// @route   DELETE api/sales/:date
// @desc    Delete daily sales log
// @access  Private
router.delete('/:date', auth, async (req, res) => {
  const { date } = req.params;
  try {
    const exist = await db.findSaleByDate(date);
    if (!exist) {
      return res.status(404).json({ message: `No sales entry found for date ${date}` });
    }
    await db.deleteSale(date);
    res.json({ message: `Sales log for ${date} has been deleted successfully` });
  } catch (err) {
    console.error('Error deleting entry:', err);
    res.status(500).json({ message: 'Server error deleting entry' });
  }
});

module.exports = router;
