const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  paymentAmount: { type: Number, required: true },
  commissionAmount: { type: Number, required: true }, // e.g. 10-15% of paymentAmount
  providerEarnings: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'completed'], default: 'pending' },
}, { timestamps: true });

module.exports = mongoose.model('Transaction', transactionSchema);
