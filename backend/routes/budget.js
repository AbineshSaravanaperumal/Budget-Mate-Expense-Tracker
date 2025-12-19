const express = require('express');
const Budget = require('../models/Budget');
const router = express.Router();

// GET budget
router.get('/', async (req, res) => {
  try {
    const { userId } = req.query;
    const budget = await Budget.findOne({ userId }).sort({ createdAt: -1 });
    res.json(budget || { income: 0, currency: 'USD' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST/PUT budget
router.post('/', async (req, res) => {
  try {
    const { userId } = req.body;
    await Budget.deleteMany({ userId });
    const budget = new Budget({ ...req.body, userId });
    const savedBudget = await budget.save();
    res.json(savedBudget);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;