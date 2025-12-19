const express = require('express');
const Expense = require('../models/Expense');
const router = express.Router();

// GET expenses
router.get('/', async (req, res) => {
  try {
    const { userId, role } = req.query;
    let expenses;
    
    if (role === 'admin') {
      expenses = await Expense.find().populate('userId', 'name email').sort({ createdAt: -1 });
    } else {
      expenses = await Expense.find({ userId }).sort({ createdAt: -1 });
    }
    
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST new expense
router.post('/', async (req, res) => {
  try {
    const expense = new Expense({ ...req.body, userId: req.body.userId });
    const savedExpense = await expense.save();
    res.status(201).json(savedExpense);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE expense
router.delete('/:id', async (req, res) => {
  try {
    await Expense.findByIdAndDelete(req.params.id);
    res.json({ message: 'Expense deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;