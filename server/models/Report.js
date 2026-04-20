const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  reporterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reportedId: { type: mongoose.Schema.Types.ObjectId, required: true }, // Can refer to User, Job, or Gig
  reportedType: { type: String, enum: ['User', 'Job', 'Gig'], required: true },
  reason: { type: String, required: true },
  status: { type: String, enum: ['open', 'resolved', 'dismissed'], default: 'open' },
}, { timestamps: true });

module.exports = mongoose.model('Report', reportSchema);
