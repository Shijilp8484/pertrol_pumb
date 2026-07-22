const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');

// @route   GET api/settings/commission
// @desc    Get current commission rates
// @access  Private
router.get('/commission', auth, async (req, res) => {
  try {
    const rates = await db.getCommissionRates();
    res.json(rates);
  } catch (err) {
    console.error('Error fetching commission rates:', err);
    res.status(500).json({ message: 'Server error fetching commission rates' });
  }
});

// @route   POST api/settings/commission
// @desc    Update commission rates
// @access  Private
router.post('/commission', auth, async (req, res) => {
  const { msCommissionRate, hsdCommissionRate } = req.body;
  const username = req.user?.username || 'Admin';

  if (msCommissionRate === undefined || hsdCommissionRate === undefined) {
    return res.status(400).json({ message: 'Both MS and HSD commission rates are required' });
  }

  try {
    const updatedRates = await db.updateCommissionRates(
      Number(msCommissionRate),
      Number(hsdCommissionRate),
      username
    );
    res.json({ message: 'Commission rates updated successfully', rates: updatedRates });
  } catch (err) {
    console.error('Error updating commission rates:', err);
    res.status(500).json({ message: 'Server error updating commission rates' });
  }
});

module.exports = router;
