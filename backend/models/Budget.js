const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema({
  income: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'USD'
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Budget', budgetSchema);