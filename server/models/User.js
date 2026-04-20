const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, sparse: true },
  phone: { type: String, unique: true, sparse: true },
  phoneVerified: { type: Boolean, default: false },
  password: { type: String, required: true },
  role: { type: String, enum: ['customer', 'provider', 'admin'], default: 'customer' },
  tokenVersion: { type: Number, default: 0 }, // Incremented on logout-all

  // Location
  location: { type: String },
  locationCoordinates: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] }, // [longitude, latitude]
  },

  // Customer specific
  preferredNeighborhoods: [{ type: String }],

  // Provider specific
  bio: { type: String },
  skills: [{ type: String }],
  portfolio: [{ type: String }],
  serviceAreas: [{ type: String }],
  hourlyRate: { type: Number },
  pricingType: { type: String, enum: ['hourly', 'fixed'], default: 'fixed' },

  // Trust & Safety (Pakistan)
  cnicNumber: { type: String },
  cnicFrontUrl: { type: String },
  cnicBackUrl: { type: String },
  selfieUrl: { type: String },
  policeVerificationUrl: { type: String },
  neighborhoodReferences: [{ name: String, phone: String, relationship: String }],
  verificationStatus: {
    type: String,
    enum: ['unverified', 'pending_review', 'verified'],
    default: 'unverified'
  },

  // Financial & Stats
  walletBalance: { type: Number, default: 0 },
  ratingAvg: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
}, { timestamps: true });

userSchema.index({ locationCoordinates: '2dsphere' });

module.exports = mongoose.model('User', userSchema);
